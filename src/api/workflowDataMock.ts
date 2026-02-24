/**
 * Template workflow data used by the sample app.
 * Replace the value below with the real WORKFLOW_DATA provided by your backend/SDK team.
 *
 * WARNING: Do NOT commit real secrets or production workflow data to source control.
 */
// export const WORKFLOW_DATA = 'REPLACE_WITH_WORKFLOW_DATA';
export const WORKFLOW_DATA = `REPLACE_WITH_WORKFLOW_DATA`;

// Optional helper to fail fast with clear error if not configured at runtime
export function getWorkflowData(): string {
  if (!WORKFLOW_DATA || WORKFLOW_DATA.startsWith('REPLACE')) {
    throw new Error(
      'WORKFLOW_DATA not configured. Please add your workflow data to src/api/workflowDataMock.ts or provide it via env.'
    );
  }
  return WORKFLOW_DATA;
}
