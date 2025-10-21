import React, { useState, useEffect } from 'react';
import { Rule } from '../lib/types';
import { RuleValidator } from '../lib/rule-validator';
import { getAllRules, getSavedCustomRules, saveCustomRules } from '../lib/rule-api';

interface RuleConfiguratorProps {
  // Add any necessary props here, e.g., initial selected rules
}

export const RuleConfigurator: React.FC<RuleConfiguratorProps> = () => {
  const [allAvailableRules, setAllAvailableRules] = useState<Rule[]>([]);
  const [selectedRules, setSelectedRules] = useState<string[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadRules = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const [rules, savedRules] = await Promise.all([
          getAllRules(),
          getSavedCustomRules(),
        ]);

        setAllAvailableRules(rules);
        setSelectedRules(savedRules.map(rule => rule.id));

        // Validate the initially loaded rules
        const validator = new RuleValidator(rules);
        setValidationErrors(validator.validate(savedRules.map(rule => rule.id)));

      } catch (err) {
        console.error("Failed to load rules:", err);
        setError("Failed to load rules. Please try again later.");
      } finally {
        setIsLoading(false);
      }
    };

    loadRules();
  }, []);

  const handleRuleToggle = (ruleId: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const isChecked = event.target.checked;
    const newSelectedRules = isChecked
      ? [...selectedRules, ruleId]
      : selectedRules.filter(id => id !== ruleId);

    setSelectedRules(newSelectedRules);

    // Re-validate on toggle
    const validator = new RuleValidator(allAvailableRules);
    setValidationErrors(validator.validate(newSelectedRules));
  };

  const handleSave = async () => {
    if (validationErrors.length > 0) {
      alert("Cannot save: Please resolve the validation errors first.");
      return;
    }

    try {
      const success = await saveCustomRules(
        allAvailableRules.filter(rule => selectedRules.includes(rule.id))
      );
      if (success) {
        alert("Custom rules saved successfully!");
      } else {
        alert("Failed to save custom rules. Please check the console for details.");
      }
    } catch (err) {
      console.error("Failed to save rules:", err);
      alert("An error occurred while saving rules. Please try again.");
    }
  };

  if (isLoading) {
    return <div>Loading rules...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  return (
    <div>
      <h2>Configure Game Rules</h2>

      {validationErrors.length > 0 && (
        <div style={{ color: 'red', marginBottom: '15px' }}>
          <h3>Validation Errors:</h3>
          <ul>
            {validationErrors.map((err, index) => (
              <li key={index}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      <div>
        <h3>Available Rules:</h3>
        {allAvailableRules.map(rule => (
          <div key={rule.id} style={{ margin: '10px 0' }}>
            <label>
              <input
                type="checkbox"
                checked={selectedRules.includes(rule.id)}
                onChange={handleRuleToggle(rule.id)}
                disabled={
                  // Disable checkbox if it causes immediate conflicts with already selected rules
                  !selectedRules.includes(rule.id) &&
                  validationErrors.some(err => err.includes(rule.name))
                }
              />
              {rule.name}
            </label>
            <p style={{ fontSize: '0.9em', marginLeft: '20px' }}>{rule.description}</p>
            {rule.conflictsWith && rule.conflictsWith.length > 0 && (
              <p style={{ fontSize: '0.8em', marginLeft: '20px', color: 'grey' }}>
                Conflicts with: {rule.conflictsWith.join(', ')}
              </p>
            )}
          </div>
        ))}
      </div>

      <button onClick={handleSave} disabled={isLoading || validationErrors.length > 0} style={{ marginTop: '20px', padding: '10px 20px' }}>
        Save Configuration
      </button>
    </div>
  );
};