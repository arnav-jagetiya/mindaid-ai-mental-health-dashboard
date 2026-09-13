import uuid
from datetime import datetime, timedelta, timezone
from jose import jwt, JWTError, ExpiredSignatureError

from src.shared.config.settings import get_settings
from src.features.auth.domain.schemas.token import TokenPayload
from src.features.auth.domain.exceptions import InvalidTokenException, TokenExpiredException

settings = get_settings()


class JWTService:
    """Service encapsulating JWT generation, decoding, and validation."""

    @staticmethod
    def create_access_token(user_id: uuid.UUID) -> str:
        """Generate a signed Access Token (default lifetime 15 minutes)."""
        now = datetime.now(timezone.utc)
        expire = now + timedelta(minutes=settings.jwt_access_expire_minutes)
        payload = {
            "sub": str(user_id),
            "type": "access",
            "jti": str(uuid.uuid4()),
            "iat": int(now.timestamp()),
            "nbf": int(now.timestamp()),
            "exp": int(expire.timestamp()),
        }
        if settings.jwt_issuer:
            payload["iss"] = settings.jwt_issuer
        if settings.jwt_audience:
            payload["aud"] = settings.jwt_audience

        return jwt.encode(payload, settings.jwt_secret, algorithm=settings.jwt_algorithm)

    @staticmethod
    def create_refresh_token(user_id: uuid.UUID) -> str:
        """Generate a signed Refresh Token (default lifetime 7 days)."""
        now = datetime.now(timezone.utc)
        expire = now + timedelta(days=settings.jwt_refresh_expire_days)
        payload = {
            "sub": str(user_id),
            "type": "refresh",
            "jti": str(uuid.uuid4()),
            "iat": int(now.timestamp()),
            "nbf": int(now.timestamp()),
            "exp": int(expire.timestamp()),
        }
        if settings.jwt_issuer:
            payload["iss"] = settings.jwt_issuer
        if settings.jwt_audience:
            payload["aud"] = settings.jwt_audience

        return jwt.encode(payload, settings.jwt_secret, algorithm=settings.jwt_algorithm)

    @staticmethod
    def decode_token(token: str) -> TokenPayload:
        """Decode and validate a signed JWT token."""
        try:
            options = {
                "verify_signature": True,
                "verify_aud": bool(settings.jwt_audience),
                "verify_iss": bool(settings.jwt_issuer),
                "verify_exp": True,
                "verify_nbf": True,
                "verify_iat": True,
            }
            payload_dict = jwt.decode(
                token,
                settings.jwt_secret,
                algorithms=[settings.jwt_algorithm],
                audience=settings.jwt_audience if settings.jwt_audience else None,
                issuer=settings.jwt_issuer if settings.jwt_issuer else None,
                options=options,
            )
            return TokenPayload(
                sub=payload_dict.get("sub"),
                type=payload_dict.get("type"),
                jti=payload_dict.get("jti"),
                iat=payload_dict.get("iat"),
                nbf=payload_dict.get("nbf"),
                exp=payload_dict.get("exp"),
            )
        except ExpiredSignatureError:
            raise TokenExpiredException()
        except JWTError:
            raise InvalidTokenException()
