from typing import Dict, Any, List

class BlackoutEngine:
    @staticmethod
    def calculate_drop_pct(baseline: float, post_flood: float) -> float:
        if baseline <= 0:
            return 0.0
        drop = ((baseline - post_flood) / baseline) * 100.0
        return max(0.0, min(100.0, round(drop, 1)))

    @classmethod
    def evaluate_settlement(cls, baseline: float, post_flood: float) -> Dict[str, Any]:
        drop_pct = cls.calculate_drop_pct(baseline, post_flood)
        is_blackout = (drop_pct >= 50.0) or (post_flood <= 4.0 and baseline >= 10.0)
        
        if drop_pct >= 85.0:
            severity = "Total Grid Blackout"
            severity_code = "CRITICAL"
        elif drop_pct >= 70.0:
            severity = "Severe Power Loss"
            severity_code = "HIGH"
        elif drop_pct >= 50.0:
            severity = "Moderate Outage"
            severity_code = "MODERATE"
        else:
            severity = "Normal / Nominal Lighting"
            severity_code = "NOMINAL"

        return {
            "drop_pct": drop_pct,
            "is_blackout": is_blackout,
            "severity": severity,
            "severity_code": severity_code
        }
