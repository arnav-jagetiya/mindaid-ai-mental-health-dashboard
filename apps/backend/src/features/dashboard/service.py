import uuid
from datetime import date, timedelta, datetime, timezone
from decimal import Decimal
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc, and_

from src.features.mood.domain.models.mood import MoodEntry
from src.features.journal.domain.models.journal import JournalEntry
from src.features.dashboard.schemas import (
    DashboardSummary,
    TrendMetric,
    ActivityEntry,
)


def _calc_trend(recent_avg: Optional[float], prior_avg: Optional[float], threshold: float = 0.3) -> str:
    """Deterministic trend calculation comparing recent vs prior window."""
    if recent_avg is None:
        return "insufficient_data"
    if prior_avg is None:
        return "stable"  # Only have recent data, can't compare
    diff = recent_avg - prior_avg
    if abs(diff) < threshold:
        return "stable"
    return "up" if diff > 0 else "down"


def _calc_stress_trend(recent_avg: Optional[float], prior_avg: Optional[float], threshold: float = 0.3) -> str:
    """For stress, lower is favorable, so invert the direction label."""
    if recent_avg is None:
        return "insufficient_data"
    if prior_avg is None:
        return "stable"
    diff = recent_avg - prior_avg
    if abs(diff) < threshold:
        return "stable"
    # For stress: going down is favorable ('down' means stress decreased)
    return "up" if diff > 0 else "down"


async def get_dashboard_summary(
    session: AsyncSession,
    user_id: uuid.UUID,
    days: int = 30,
) -> DashboardSummary:
    """Build dashboard summary from mood and journal data."""
    today = date.today()
    period_start = today - timedelta(days=days)
    mid_point = today - timedelta(days=days // 2)

    # --- Mood data ---
    mood_result = await session.execute(
        select(MoodEntry)
        .where(
            MoodEntry.user_id == user_id,
            MoodEntry.is_deleted == False,
            MoodEntry.entry_date >= period_start,
            MoodEntry.entry_date <= today,
        )
        .order_by(MoodEntry.entry_date.asc())
    )
    mood_entries = mood_result.scalars().all()

    # Split into recent and prior halves for trend calculation
    recent_moods = [m for m in mood_entries if m.entry_date > mid_point]
    prior_moods = [m for m in mood_entries if m.entry_date <= mid_point]

    def avg_field(entries, field):
        vals = [getattr(e, field) for e in entries if getattr(e, field) is not None]
        if not vals:
            return None
        return round(sum(float(v) if isinstance(v, Decimal) else v for v in vals) / len(vals), 1)

    mood_metric = TrendMetric(
        average=avg_field(mood_entries, "mood_score"),
        latest=float(mood_entries[-1].mood_score) if mood_entries else None,
        trend=_calc_trend(avg_field(recent_moods, "mood_score"), avg_field(prior_moods, "mood_score")),
        count=len(mood_entries),
    )

    stress_metric = TrendMetric(
        average=avg_field(mood_entries, "stress_level"),
        latest=float(mood_entries[-1].stress_level) if mood_entries and mood_entries[-1].stress_level else None,
        trend=_calc_stress_trend(avg_field(recent_moods, "stress_level"), avg_field(prior_moods, "stress_level")),
        count=len([m for m in mood_entries if m.stress_level is not None]),
    )

    energy_metric = TrendMetric(
        average=avg_field(mood_entries, "energy_level"),
        latest=float(mood_entries[-1].energy_level) if mood_entries and mood_entries[-1].energy_level else None,
        trend=_calc_trend(avg_field(recent_moods, "energy_level"), avg_field(prior_moods, "energy_level")),
        count=len([m for m in mood_entries if m.energy_level is not None]),
    )

    sleep_avg = avg_field(mood_entries, "sleep_hours")

    # Build chart data with appropriate aggregation
    mood_chart_data = []
    
    from collections import defaultdict
    
    if days > 30:
        # Aggregate by week for 90 days
        grouped = defaultdict(list)
        for m in mood_entries:
            # Get start of week (Monday)
            week_start = m.entry_date - timedelta(days=m.entry_date.weekday())
            grouped[week_start.isoformat()].append(m)
            
        for date_str, entries in grouped.items():
            moods = [e.mood_score for e in entries if e.mood_score is not None]
            stresses = [e.stress_level for e in entries if e.stress_level is not None]
            energies = [e.energy_level for e in entries if e.energy_level is not None]
            
            entry_data = {"date": date_str}
            if moods:
                entry_data["mood_score"] = round(sum(moods) / len(moods), 1)
            if stresses:
                entry_data["stress_level"] = round(sum(stresses) / len(stresses), 1)
            if energies:
                entry_data["energy_level"] = round(sum(energies) / len(energies), 1)
            mood_chart_data.append(entry_data)
    else:
        # Aggregate by day
        grouped = defaultdict(list)
        for m in mood_entries:
            grouped[m.entry_date.isoformat()].append(m)
            
        for date_str, entries in grouped.items():
            moods = [e.mood_score for e in entries if e.mood_score is not None]
            stresses = [e.stress_level for e in entries if e.stress_level is not None]
            energies = [e.energy_level for e in entries if e.energy_level is not None]
            
            entry_data = {"date": date_str}
            if moods:
                entry_data["mood_score"] = round(sum(moods) / len(moods), 1)
            if stresses:
                entry_data["stress_level"] = round(sum(stresses) / len(stresses), 1)
            if energies:
                entry_data["energy_level"] = round(sum(energies) / len(energies), 1)
            mood_chart_data.append(entry_data)

    # --- Journal data ---
    journal_result = await session.execute(
        select(func.count(JournalEntry.id))
        .where(
            JournalEntry.user_id == user_id,
            JournalEntry.is_deleted == False,
            JournalEntry.entry_date >= period_start,
            JournalEntry.entry_date <= today,
        )
    )
    journal_count = journal_result.scalar() or 0

    # --- Streak calculation (consecutive days with mood or journal) ---
    active_dates_set = set()
    for m in mood_entries:
        active_dates_set.add(m.entry_date)

    journal_dates_result = await session.execute(
        select(JournalEntry.entry_date)
        .where(
            JournalEntry.user_id == user_id,
            JournalEntry.is_deleted == False,
            JournalEntry.entry_date >= period_start,
            JournalEntry.entry_date <= today,
        )
        .distinct()
    )
    for row in journal_dates_result.scalars().all():
        active_dates_set.add(row)

    streak = 0
    check_date = today
    while check_date in active_dates_set:
        streak += 1
        check_date -= timedelta(days=1)

    # --- Recent activity (last 10 items) ---
    recent_activity: list[ActivityEntry] = []

    # Recent moods
    recent_mood_result = await session.execute(
        select(MoodEntry)
        .where(
            MoodEntry.user_id == user_id,
            MoodEntry.is_deleted == False,
        )
        .order_by(desc(MoodEntry.created_at))
        .limit(10)
    )
    for m in recent_mood_result.scalars().all():
        recent_activity.append(ActivityEntry(
            type="mood_checkin",
            title=f"Mood check-in",
            score=float(m.mood_score),
            timestamp=m.created_at if m.created_at.tzinfo else m.created_at.replace(tzinfo=timezone.utc),
            date=m.entry_date,
        ))

    # Recent journals
    recent_journal_result = await session.execute(
        select(JournalEntry.id, JournalEntry.title, JournalEntry.content, JournalEntry.entry_date, JournalEntry.created_at)
        .where(
            JournalEntry.user_id == user_id,
            JournalEntry.is_deleted == False,
        )
        .order_by(desc(JournalEntry.created_at))
        .limit(10)
    )
    for row in recent_journal_result.all():
        title = row.title or "Journal entry"
        # Safe preview: first 80 chars of content
        preview = row.content[:80] + ("..." if len(row.content) > 80 else "") if row.content else None
        ts = row.created_at if row.created_at.tzinfo else row.created_at.replace(tzinfo=timezone.utc)
        recent_activity.append(ActivityEntry(
            type="journal_entry",
            title=title,
            preview=preview,
            timestamp=ts,
            date=row.entry_date,
        ))

    # Sort by timestamp desc (keeping up to 20 items total for the modal)
    recent_activity.sort(key=lambda a: a.timestamp, reverse=True)

    return DashboardSummary(
        period_start=period_start,
        period_end=today,
        mood=mood_metric,
        stress=stress_metric,
        energy=energy_metric,
        sleep_avg_hours=sleep_avg,
        journal_count=journal_count,
        mood_count=len(mood_entries),
        streak_days=streak,
        recent_activity=recent_activity,
        mood_chart_data=mood_chart_data,
    )
