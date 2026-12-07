from models.restaurant import Restaurant

VENDOR_VERIFICATION_STAGES = ("registration", "documentation", "pending_review", "verified")


def verification_stage_for_business(business: Restaurant | None) -> str:
    if not business:
        return "registration"
    if business.business_verified:
        return "verified"
    if not business.business_details_submitted_at:
        return "registration"
    if business.verification_documents:
        return "pending_review"
    return "documentation"


verification_stage_for_restaurant = verification_stage_for_business
