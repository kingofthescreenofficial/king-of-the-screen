"""Executable specification only: no blockchain, signatures, or real transfers."""
from dataclasses import dataclass, replace
from economy import UNIT, GOAL, next_price

@dataclass(frozen=True)
class State:
    version: int = 0
    price: int = UNIT
    treasury: int = 0
    king: str = ''
    closed: bool = False

@dataclass(frozen=True)
class Request:
    expected_version: int
    amount: int
    buyer: str
    content_hash: str
    approved_hash: str
    expires_at: int

class Rejected(ValueError):
    pass

def capture(state, request, balance, now, treasury_percent):
    # Explicit accounting policy while 100%/95% instructions await resolution.
    if treasury_percent not in (95, 100):
        raise Rejected('unsupported accounting policy')
    if state.closed:
        raise Rejected('auction closed')
    if request.expected_version != state.version:
        raise Rejected('stale throne')
    if request.amount != state.price:
        raise Rejected('incorrect amount')
    if not request.buyer or not request.content_hash:
        raise Rejected('missing identity or content')
    if request.content_hash != request.approved_hash:
        raise Rejected('content changed')
    if now >= request.expires_at:
        raise Rejected('approval expired')
    if balance < request.amount:
        raise Rejected('insufficient funds')
    treasury = state.treasury + request.amount * treasury_percent // 100
    return replace(state, version=state.version + 1,
                   price=next_price(state.price), treasury=treasury,
                   king=request.buyer, closed=treasury >= GOAL), balance - request.amount
