from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


class PasswordService:
    """Service encapsulating BCrypt password hashing and verification."""

    @staticmethod
    def _truncate_password(password: str) -> str:
        """Truncate raw password to 72 bytes to satisfy BCrypt specification."""
        if not password:
            return ""
        # BCrypt operates on max 72 bytes
        encoded = password.encode("utf-8")[:72]
        return encoded.decode("utf-8", errors="ignore")

    @classmethod
    def hash_password(cls, password: str) -> str:
        """Hash a plaintext password using BCrypt."""
        safe_password = cls._truncate_password(password)
        return pwd_context.hash(safe_password)

    @classmethod
    def verify_password(cls, plain_password: str, hashed_password: str) -> bool:
        """Verify a plaintext password against a stored BCrypt hash."""
        if not plain_password or not hashed_password:
            return False
        safe_password = cls._truncate_password(plain_password)
        try:
            return pwd_context.verify(safe_password, hashed_password)
        except Exception:
            return False
