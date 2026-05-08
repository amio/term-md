## TDD Task Execution Protocol

Decompose the task into multiple execution stages, strictly adhering to TDD (Test-Driven Development) with a Red/Green/Refactor cycle. Log the time taken for each stage and ensure that all code changes are committed only after passing the audit.

### Workflow for each stage

1. Execution: Delegate the task to a *Worker Sub-agent* for implementation.
2. Independent Audit: Once finished, delegate the output to an *Auditor Sub-agent* for a critical review. The audit must evaluate: completion status, architectural integrity and scalability, code simplicity and maintainability.
3. Remediation: Delegate the task to a *Worker Sub-agent* to address all audit findings/vulnerabilities.
4. Commit: Commit the code only after audit approval.

### Final Review

After completing all stages, conduct a holistic system review with the *Auditor Sub-agent*. Provide a comprehensive summary report, address any remaining audit concerns, perform final optimizations, and commit the final result.
