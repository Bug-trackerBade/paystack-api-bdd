Feature: One reference, one transaction

  Networks fail after the server has already done the work. Paystack identifies a
  transaction by its reference, so a retry after a timeout, a dropped connection
  or a user pressing Pay twice must not open a second transaction.

  Amounts are in kobo: 200000 is NGN 2,000.

  Scenario: Retrying with the same reference does not create a second transaction
    Given I have a fresh transaction reference
    When I initialize a 200000 kobo transaction with that reference
    And I initialize a 200000 kobo transaction with that reference
    Then the first request is accepted
    And the second request is rejected as a duplicate reference
    And the stored transaction amount is 200000 kobo

  Scenario: A different reference creates a genuinely separate transaction
    Given I have a fresh transaction reference
    When I initialize a 200000 kobo transaction with that reference
    And I initialize a 200000 kobo transaction with a different reference
    Then both requests are accepted
    And the two transactions are different

  Scenario: Reusing a reference with a different amount changes nothing
    Given I have a fresh transaction reference
    When I initialize a 200000 kobo transaction with that reference
    And I initialize a 500000 kobo transaction with that reference
    Then the second request is rejected as a duplicate reference
    And the stored transaction amount is 200000 kobo
