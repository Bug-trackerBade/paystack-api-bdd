Feature: Refund arithmetic

  Refunds are where money quietly goes missing. Paystack queues them, so an
  accepted refund is "pending" at first. These scenarios add up what was recorded.

  Background:
    Given a successful payment of 1000000 kobo

  Scenario: Partial refunds accumulate
    When I refund 300000 kobo
    And I refund 250000 kobo
    Then every refund is accepted
    And the recorded refunds total 550000 kobo

  Scenario: Refunds cannot add up to more than was paid
    When I refund 300000 kobo
    And I refund 800000 kobo
    Then the last refund is rejected with "cannot exceed original transaction amount"
    And the recorded refunds total 300000 kobo

  Scenario: A single refund larger than the payment is rejected
    When I refund 1500000 kobo
    Then the last refund is rejected with "exceeds transaction amount"
    And the recorded refunds total 0 kobo

  Scenario: A fully refunded payment cannot be refunded again
    When I refund 1000000 kobo
    And I refund 100000 kobo
    Then the last refund is rejected with "refund already exist"
    And the recorded refunds total 1000000 kobo

  # Observed Paystack behaviour, not a safeguard: the caller must prevent this.
  Scenario: An identical partial refund sent twice pays out twice
    When I refund 300000 kobo
    And I refund 300000 kobo
    Then every refund is accepted
    And the recorded refunds total 600000 kobo
