import { Rule } from './types';
import { RuleValidator } from './rule-validator';

// Mock storage for custom rules. In a real application, this would interact with a backend API or local storage.
let customRulesStorage: Rule[] = [];
const ruleValidator = new RuleValidator(customRulesStorage); // Initialize with empty rules, will be updated

/**
 * Initializes the Rule API with a set of available rules.
 * @param availableRules - The initial list of all possible rules.
 */
export const initializeRuleAPI = (availableRules: Rule[]) => {
  customRulesStorage = availableRules;
  // Note: If RuleValidator needed to be re-instantiated with new rules, it would happen here.
  // For now, we assume the validator uses the same rule definitions as the API.
};

/**
 * Retrieves all available rules.
 * @returns A promise that resolves to an array of all available rules.
 */
export const getAllRules = async (): Promise<Rule[]> => {
  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, 50));
  return [...customRulesStorage]; // Return a copy to prevent direct mutation
};

/**
 * Retrieves the currently saved custom rules.
 * @returns A promise that resolves to an array of saved custom rules.
 */
export const getSavedCustomRules = async (): Promise<Rule[]> => {
  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, 50));
  // In a real app, this would fetch from persistent storage (e.g., localStorage, backend)
  // For now, we return the current state of customRulesStorage.
  // A more robust implementation would involve retrieving user-specific saved rules.
  return [...customRulesStorage]; // Return a copy
};

/**
 * Saves a new set of custom rules.
 * @param rulesToSave - An array of rules to save.
 * @returns A promise that resolves to a boolean indicating success.
 */
export const saveCustomRules = async (rulesToSave: Rule[]): Promise<boolean> => {
  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, 100));

  // Basic validation: check for duplicate IDs
  const ruleIds = new Set<string>();
  for (const rule of rulesToSave) {
    if (ruleIds.has(rule.id)) {
      console.error(`Rule API Error: Duplicate rule ID found - ${rule.id}`);
      return false; // Indicate failure due to duplicate ID
    }
    ruleIds.add(rule.id);
  }

  // TODO: Integrate with RuleValidator for validation before saving
  // const validationErrors = ruleValidator.validate(rulesToSave.map(r => r.id));
  // if (validationErrors.length > 0) {
  //   console.error('Rule API Error: Validation failed -', validationErrors);
  //   return false;
  // }

  customRulesStorage = [...rulesToSave]; // Save a copy
  console.log('Custom rules saved successfully.');
  return true; // Indicate success
};

/**
 * Adds a new rule.
 * @param newRule - The rule to add.
 * @returns A promise that resolves to a boolean indicating success.
 */
export const addRule = async (newRule: Rule): Promise<boolean> => {
  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, 50));

  const existingRuleIds = new Set(customRulesStorage.map(r => r.id));
  if (existingRuleIds.has(newRule.id)) {
    console.error(`Rule API Error: Rule with ID "${newRule.id}" already exists.`);
    return false;
  }

  customRulesStorage.push(newRule);
  console.log(`Rule "${newRule.name}" added successfully.`);
  return true;
};

/**
 * Updates an existing rule.
 * @param updatedRule - The rule with updated information.
 * @returns A promise that resolves to a boolean indicating success.
 */
export const updateRule = async (updatedRule: Rule): Promise<boolean> => {
  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, 50));

  const ruleIndex = customRulesStorage.findIndex(rule => rule.id === updatedRule.id);
  if (ruleIndex === -1) {
    console.error(`Rule API Error: Rule with ID "${updatedRule.id}" not found.`);
    return false;
  }

  // TODO: Add validation if needed before update
  customRulesStorage[ruleIndex] = updatedRule;
  console.log(`Rule "${updatedRule.name}" updated successfully.`);
  return true;
};

/**
 * Deletes a rule by its ID.
 * @param ruleId - The ID of the rule to delete.
 * @returns A promise that resolves to a boolean indicating success.
 */
export const deleteRule = async (ruleId: string): Promise<boolean> => {
  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, 50));

  const initialLength = customRulesStorage.length;
  customRulesStorage = customRulesStorage.filter(rule => rule.id !== ruleId);
  const success = customRulesStorage.length < initialLength;

  if (success) {
    console.log(`Rule with ID "${ruleId}" deleted successfully.`);
  } else {
    console.error(`Rule API Error: Rule with ID "${ruleId}" not found.`);
  }
  return success;
};