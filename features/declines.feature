Feature: Declined cards surface as failures

  A declined card is a normal business outcome. The risk is code that treats
  "Charge attempted" as "payment received", so each scenario checks what was stored.

  Scenario Outline: A card that is <problem> leaves the payment unsuccessful
    When I charge 200000 kobo to the <card> test card
    Then the charge is rejected with "<reason>"
    And the stored transaction status is "failed"

    Examples:
      | problem       | card               | reason             |
      | declined      | declined           | Declined           |
      | out of funds  | insufficient funds | Insufficient funds |

  Scenario: A successful card is stored as paid in full
    When I charge 200000 kobo to the successful test card
    Then the stored transaction status is "success"
    And the stored transaction amount is 200000 kobo
