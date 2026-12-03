import unittest
from dataclasses import replace
from capture_model import State, Request, Rejected, capture
from economy import UNIT, GOAL, validate

class CaptureTests(unittest.TestCase):
    def setUp(self):
        self.state = State()
        self.request = Request(0, UNIT, 'alice', 'content-a', 'content-a', 100)

    def test_price_boundaries_and_goal(self):
        validate()

    def test_success_updates_throne_and_debits_once(self):
        state, balance = capture(self.state, self.request, 10 * UNIT, 10, 100)
        self.assertEqual((state.version, state.king, state.treasury, balance),
                         (1, 'alice', UNIT, 9 * UNIT))

    def test_two_requests_for_same_throne_only_first_succeeds(self):
        for first, second in [('alice', 'bob'), ('bob', 'alice')]:
            state, _ = capture(self.state, replace(self.request, buyer=first), 10 * UNIT, 10, 100)
            with self.assertRaisesRegex(Rejected, 'stale throne'):
                capture(state, replace(self.request, buyer=second), 10 * UNIT, 10, 100)
            self.assertEqual((state.king, state.treasury), (first, UNIT))

    def test_replay_is_rejected(self):
        state, balance = capture(self.state, self.request, 10 * UNIT, 10, 100)
        with self.assertRaises(Rejected):
            capture(state, self.request, balance, 10, 100)
        self.assertEqual(balance, 9 * UNIT)

    def test_invalid_requests_preserve_input_state(self):
        for request in [replace(self.request, amount=0),
                        replace(self.request, amount=2*UNIT),
                        replace(self.request, content_hash='changed'),
                        replace(self.request, expires_at=10),
                        replace(self.request, buyer='')]:
            with self.assertRaises(Rejected):
                capture(self.state, request, 10 * UNIT, 10, 100)
            self.assertEqual(self.state, State())

    def test_insufficient_balance(self):
        with self.assertRaisesRegex(Rejected, 'insufficient funds'):
            capture(self.state, self.request, UNIT-1, 10, 100)

    def test_goal_crossing_closes_auction_for_both_policies(self):
        for share in (95, 100):
            initial = replace(self.state, treasury=GOAL-1)
            state, _ = capture(initial, self.request, UNIT, 10, share)
            self.assertTrue(state.closed)
            with self.assertRaisesRegex(Rejected, 'auction closed'):
                capture(state, replace(self.request, expected_version=1, amount=state.price),
                        10*UNIT, 10, share)

if __name__ == '__main__':
    unittest.main()
