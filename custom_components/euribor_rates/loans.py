"""A loan tied to Euribor: its reset days and the rate each one locks.

A loan's rate is reset once per its maturity from the day it started, a 12 month loan once a year and a 3 month one four
times. Each reset locks the Euribor of the reset day, or of the last day before it with a rate when the day had none.
"""

from __future__ import annotations

import calendar
from dataclasses import dataclass
from datetime import date, timedelta
from decimal import ROUND_CEILING, ROUND_FLOOR, Decimal

from .rates import Rate, latest

# The maturities a loan can follow, with the months between its resets.
MONTHS_BY_MATURITY = {"1 month": 1, "3 months": 3, "6 months": 6, "12 months": 12}

# The ways a bank rounds a loan's rate to its step, the default first.
ROUNDINGS = ["nearest", "up", "down"]


@dataclass(frozen=True)
class LoanRates:
    """What the sensors of one loan show."""

    # The Euribor the loan's rate is locked to, None if the file has no rate on or before the reset.
    reference: Rate | None
    # The reset that locked it.
    reset: date
    # The latest reset's rate isn't out yet, so the reference is still the previous reset's.
    pending: bool
    next_reset: date
    newest: Rate | None


@dataclass(frozen=True)
class LockPeriod:
    """A reset, the next one, and the Euribor the reset locked for the time between them."""

    reset: date
    until: date
    rate: Rate


def interest_rate(euribor: float, margin: float, step: float = 0, rounding: str = ROUNDINGS[0]) -> float:
    """Euribor and the margin, rounded to the bank's step when it has one. An exact half goes up to the nearest.

    Counted in decimals, as a float sum a hair over a step would be rounded up a whole step.
    """
    total = Decimal(str(euribor)) + Decimal(str(margin))
    if not step:
        return float(total)
    unit = Decimal(str(step))
    steps = total / unit
    if rounding == "nearest":
        steps += Decimal("0.5")
    return float(steps.to_integral_value(ROUND_CEILING if rounding == "up" else ROUND_FLOOR) * unit)


def add_months(day: date, months: int) -> date:
    """The same day of the month, months later or earlier, or that month's last day when it is shorter."""
    years, month = divmod(day.month - 1 + months, 12)
    year = day.year + years
    return date(year, month + 1, min(day.day, calendar.monthrange(year, month + 1)[1]))


def resets_around(start: date, months: int, today: date) -> tuple[date, date, date]:
    """The reset before the latest one, the latest one on or before today, and the next one after today.

    Every reset is counted from the loan's start, so a loan started on the 31st returns to the 31st after a shorter
    month.
    """
    count = ((today.year - start.year) * 12 + today.month - start.month) // months
    if add_months(start, count * months) > today:
        count -= 1
    before, latest_reset, next_reset = (add_months(start, (count + step) * months) for step in (-1, 0, 1))
    return before, latest_reset, next_reset


def locked(rates: list[Rate], reset: date, lock_days: int = 0) -> Rate | None:
    """The rate a reset locks, or None while it can't be known yet.

    Each rate is published on the next working day. Euribor has no rates on weekends, so a reset on a Saturday or a
    Sunday locks Friday's rate as soon as that is out. A holiday's reset locks the day before it, which shows only
    once a later day's rate is in.

    A bank that locks the rate lock_days working days before the reset takes the rate that many days with a rate
    before the reset day, as Euribor has a rate on every TARGET working day and on no other.
    """
    last_day = reset - timedelta(days=1 if lock_days else 0)
    last_working_day = last_day - timedelta(days=max(0, last_day.weekday() - 4))
    if not rates or rates[-1].date < last_working_day.isoformat():
        return None
    day = reset.isoformat()
    if not lock_days:
        return next((rate for rate in reversed(rates) if rate.date <= day), None)
    before = (rate for rate in reversed(rates) if rate.date < day)
    return next((rate for count, rate in enumerate(before, 1) if count == lock_days), None)


def loan_rates(rates: list[Rate], start: date, months: int, today: date, lock_days: int = 0) -> LoanRates:
    before, latest_reset, next_reset = resets_around(start, months, today)
    reference = locked(rates, latest_reset, lock_days)
    if reference is not None:
        return LoanRates(reference, latest_reset, False, next_reset, latest(rates))
    # Until the latest reset's rate is out the previous reset's holds, but a loan that has only just started has none.
    if before < start:
        return LoanRates(None, latest_reset, True, next_reset, latest(rates))
    return LoanRates(locked(rates, before, lock_days), before, True, next_reset, latest(rates))


def loan_periods(rates: list[Rate], start: date, months: int, today: date, lock_days: int = 0) -> list[LockPeriod]:
    """Every reset from the loan's start up to today whose rate is known, with the rate it locked."""
    periods = []
    count = 0
    reset = start
    while reset <= today:
        until = add_months(start, (count + 1) * months)
        rate = locked(rates, reset, lock_days)
        if rate is not None:
            periods.append(LockPeriod(reset, until, rate))
        count += 1
        reset = until
    return periods
