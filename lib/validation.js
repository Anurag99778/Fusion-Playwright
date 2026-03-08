export function validateAIOutput(aiOutput) {
  if (!aiOutput || !Array.isArray(aiOutput.rows)) throw new Error('Invalid AI output structure');
  for (const r of aiOutput.rows) {
    if (r.status === 'work') {
      const total = r.allocations.reduce((s, a) => s + (a.hours || 0), 0);
      if (Math.abs(total - 9.0) > 0.1) throw new Error(`Invalid hours total for ${r.day}: ${total}`);
    }
  }
  return true;
}

// More comprehensive validations
export function validateAIAndInput(aiOutput, input) {
  // Basic structure
  validateAIOutput(aiOutput);

  // Ensure rows count matches
  if (!input || !Array.isArray(input.rows)) throw new Error('Invalid input structure');
  if (aiOutput.rows.length !== input.rows.length) throw new Error('Row count mismatch between UI input and AI output');

  // For each work row, ensure allocation pct sums to 100 (if allocations visible)
  for (let i = 0; i < input.rows.length; ++i) {
    const inRow = input.rows[i];
    const aiRow = aiOutput.rows[i];
    if (inRow.status === 'work' && (inRow.allocations || []).length > 0) {
      const pctSum = inRow.allocations.reduce((s, a) => s + (a.pct || 0), 0);
      if (Math.abs(pctSum - 100) > 0.1) throw new Error(`Allocation pct does not sum to 100 for ${inRow.day}: ${pctSum}`);
      const aiProjects = (aiRow.allocations||[]).map(a=>a.project).sort().join('|');
      const inProjects = (inRow.allocations||[]).map(a=>a.project).sort().join('|');
      if (aiProjects && inProjects && aiProjects !== inProjects) throw new Error(`AI allocations projects mismatch for ${inRow.day}`);
    }
  }
  return true;
}
