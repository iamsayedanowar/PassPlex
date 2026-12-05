# Project Design and Engineering Rules

## Concentric Border Radii Rule
Always follow the concentric border radius formula whenever styling an inner element inside a rounded parent container:

$$\text{Inner Radius} = \max(0\text{px}, \text{Outer Radius} - \text{Padding})$$

**Formula:**
`Outer Radius - Padding = Inner Radius`

- Never assign the same border-radius (`var(--radius)`) to both a parent and its nested child.
- Measure the padding/inset $P$ between the outer element and the child element.
- Set the child's radius to `max(0px, calc(var(--radius) - P))` (e.g., `rounded-[max(0px,calc(var(--radius)-2px))]` for a 2px padding, `rounded-[max(0px,calc(var(--radius)-4px))]` for `p-1`).
- This guarantees uniform border clearance and prevents visual pinching or mismatched corner curves.

