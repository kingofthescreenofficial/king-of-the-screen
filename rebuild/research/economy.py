"""Offline price-ladder study. No wallet access or payment execution.

Run: python3 rebuild/research/economy.py
Assumes minimum bids only and a nominal 1 USDC = 1 USD for comparison.
All amounts are integer USDC micro-units; fees and refunds are excluded.
"""

UNIT = 1_000_000
GOAL = 1_000_000 * UNIT


def next_price(current):
    if current < 10 * UNIT:
        return current + UNIT
    if current < 100 * UNIT:
        return current + 5 * UNIT
    # Positive half-up rounding, matching Math.round, using integer arithmetic.
    return ((current * 110 + 50 * UNIT) // (100 * UNIT)) * UNIT


def simulate(treasury_percent):
    price, gross, treasury, count = UNIT, 0, 0, 0
    rows = []
    while treasury < GOAL:
        count += 1
        gross += price
        treasury += price * treasury_percent // 100
        rows.append((count, price, gross, treasury))
        price = next_price(price)
    return rows


def money(amount):
    return f"{amount // UNIT:,}.{(amount % UNIT) // 10_000:02d}"


def validate():
    for before, after in [(1, 2), (9, 10), (10, 15), (95, 100),
                          (100, 110), (115, 127)]:
        assert next_price(before * UNIT) == after * UNIT
    for share in (100, 95):
        rows = simulate(share)
        assert rows[-2][3] < GOAL <= rows[-1][3]
        assert sum(row[1] for row in rows) == rows[-1][2]
        assert all(b[1] > a[1] for a, b in zip(rows, rows[1:]))


if __name__ == "__main__":
    validate()
    print("# KOTS: nominal price ladder study\n")
    print("Minimum bids only; 1 USDC = 1 USD assumed. No demand forecast.")
    print("Fees, refunds and exchange-rate changes are excluded.\n")
    print("| Treasury share | Captures | Final price | Gross | Treasury |")
    print("| --- | ---: | ---: | ---: | ---: |")
    for share in (100, 95):
        n, price, gross, treasury = simulate(share)[-1]
        print(f"| {share}% | {n} | {money(price)} | {money(gross)} | {money(treasury)} |")
    print("\n## Selected captures (100% scenario)\n")
    print("| Capture | Price USDC | Treasury USDC |")
    print("| --- | ---: | ---: |")
    for n, price, _, treasury in simulate(100):
        if n in (1, 10, 28, 40, 50, 60, 70, 80, 90) or treasury >= GOAL:
            print(f"| {n} | {money(price)} | {money(treasury)} |")
