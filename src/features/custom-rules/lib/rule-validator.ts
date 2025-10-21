import { Rule } from './types'; // Assuming Rule type is defined in types.ts

/**
 * Validates custom rule combinations and checks for conflicts.
 */
export class RuleValidator {
  private rules: Rule[];

  constructor(rules: Rule[]) {
    this.rules = rules;
  }

  /**
   * Validates a set of selected rules against defined validation criteria.
   * @param selectedRuleIds - An array of rule IDs that are currently selected.
   * @returns An array of validation errors, or an empty array if valid.
   */
  public validate(selectedRuleIds: string[]): string[] {
    const errors: string[] = [];
    const selectedRules = this.rules.filter(rule => selectedRuleIds.includes(rule.id));

    // Check for basic rule existence
    if (selectedRules.length !== selectedRuleIds.length) {
      const foundIds = new Set(selectedRules.map(rule => rule.id));
      selectedRuleIds.forEach(id => {
        if (!foundIds.has(id)) {
          errors.push(`Rule with ID "${id}" not found.`);
        }
      });
    }

    // Check for conflicts between selected rules
    for (let i = 0; i < selectedRules.length; i++) {
      for (let j = i + 1; j < selectedRules.length; j++) {
        const ruleA = selectedRules[i];
        const ruleB = selectedRules[j];

        if (ruleA.conflictsWith?.includes(ruleB.id)) {
          errors.push(`Rule "${ruleA.name}" conflicts with rule "${ruleB.name}".`);
        }
        if (ruleB.conflictsWith?.includes(ruleA.id)) {
          errors.push(`Rule "${ruleB.name}" conflicts with rule "${ruleA.id}".`);
        }
      }
    }

    // Add any other custom validation logic here
    // e.g., checking for specific rule combinations, number of rules, etc.

    return errors;
  }

  /**
   * Checks if a specific rule can be added given the currently selected rules.
   * @param ruleIdToAdd - The ID of the rule to check.
   * @param selectedRuleIds - An array of currently selected rule IDs.
   * @returns An array of validation errors, or an empty array if valid.
   */
  public canAddRule(ruleIdToAdd: string, selectedRuleIds: string[]): string[] {
    const errors = this.validate([...selectedRuleIds, ruleIdToAdd]);
    // Filter out errors that are not related to the addition of the new rule
    // (e.g., errors among the already selected rules might be acceptable if they were previously validated)
    // For simplicity here, we return all errors if adding the new rule causes any conflict.
    return errors;
  }
}

// Example usage (for demonstration purposes, actual usage would be within the application context):
/*
const allAvailableRules: Rule[] = [
  { id: 'rule-1', name: 'Rule One', description: 'Does something', conflictsWith: ['rule-2'] },
  { id: 'rule-2', name: 'Rule Two', description: 'Does something else', conflictsWith: ['rule-1', 'rule-3'] },
  { id: 'rule-3', name: 'Rule Three', description: 'Another rule', conflictsWith: [] },
];

const validator = new RuleValidator(allAvailableRules);
const currentSelection = ['rule-1'];
const errors = validator.validate(currentSelection);
console.log('Validation errors for current selection:', errors); // Output: [] (if rule-1 has no internal conflicts)

const errorsAddingRule2 = validator.canAddRule('rule-2', currentSelection);
console.log('Validation errors adding rule-2:', errorsAddingRule2); // Output: ['Rule "Rule One" conflicts with rule "Rule Two".']

const errorsAddingRule3 = validator.canAddRule('rule-3', currentSelection);
console.log('Validation errors adding rule-3:', errorsAddingRule3); // Output: []
*/