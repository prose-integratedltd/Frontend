import random
import string
from django.utils import timezone
from jobs.models.constants import JobType


class JobNumberGenerator:
    """
    Utility engine responsible for generating standardized, unique operational
    tracking IDs based on job classification and temporal parameters.
    """

    @classmethod
    def generate_prefix(cls, job_type):
        """
        Maps the operational JobType to its standardized corporate prefix code.
        """
        mapping = {
            JobType.SEA_CLEARING: "SEA",
            JobType.AIR_CLEARING: "AIR",
            JobType.TRANSPORT: "TRN",
            JobType.PACKING_MOVING: "PAK",
            JobType.CAR_HIRE: "CAR",
            JobType.LETTER_DELIVERY: "LTR",
        }
        return mapping.get(job_type, "JOB")

    @classmethod
    def generate_unique_number(cls, job_type, model_class):
        """
        Generates a highly collision-resistant tracking number following the format:
        [PREFIX]-[YYYY]-[RANDOM_ALPHANUMERIC_5]

        Guarantees uniqueness against the active database table.
        """
        prefix = cls.generate_prefix(job_type)
        current_year = timezone.now().strftime("%Y")

        while True:
            # Generate a 5-character uppercase alphanumeric string (e.g., K9X7W)
            random_suffix = "".join(
                random.choices(string.ascii_uppercase + string.digits, k=5)
            )
            potential_job_id = f"{prefix}-{current_year}-{random_suffix}"

            # Ensure it is absolutely unique in the database before returning
            if not model_class.objects.filter(job_id=potential_job_id).exists():
                return potential_job_id
