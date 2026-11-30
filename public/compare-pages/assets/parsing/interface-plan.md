# Data flows and interface boundaries

Proposed interfaces; key controls pending verification.

## Data flow

**Customer data sources** (file stores / systems) → I01 / I02 → **Project workspace** (execution / human review) → I03 → **Delivery destinations** (customer folders / reports).

## Interface verification

### Data / direction

| Interface | Data / direction |
| --- | --- |
| I01 File intake | Documents → workspace |
| I02 System read | Records → workspace |
| I03 Delivery | Outputs → customer folder |

### Access & controls to confirm

| Interface | Access & controls to confirm |
| --- | --- |
| I01 File intake | Identity · allowed scope · location · retention |
| I02 System read | Integration method · least privilege · field limits · error handling |
| I03 Delivery | Recipients · editable format · approval · version record |

### Required evidence

| Interface | Required evidence |
| --- | --- |
| I01 File intake | Access record · read test |
| I02 System read | Interface documentation · access tests |
| I03 Delivery | Edit / access test · delivery record |

### Owner

| Interface | Owner |
| --- | --- |
| I01 File intake | IT lead |
| I02 System read | System owner |
| I03 Delivery | Business owner |

Noumi · Slide 12
