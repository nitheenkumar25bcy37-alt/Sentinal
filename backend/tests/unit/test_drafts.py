from app.services.requirements.drafts import draft
from app.schemas.contracts import Suggestions
import pytest
from pydantic import ValidationError

def test_untrusted_extra_fields_force_fallback():
    class Fake:
        def suggest(self,context):
            assert "assets" not in context
            return Suggestions.model_validate({"items":[dict(title="A",category="B",rationale="C",status="Approved")]})
    source,items=draft(dict(assets=["PII"],description="Test",goals=[]),True,Fake())
    assert source=="Template" and len(items)==4

def test_invalid_scale():
    from app.schemas.contracts import Risk
    from uuid import uuid4
    with pytest.raises(ValidationError):
        Risk(title="Example",likelihood=0,impact=5,review_id=uuid4(),requirement_ids=[])
