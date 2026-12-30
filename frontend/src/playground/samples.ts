export interface PlaygroundSample {
  id: string;
  filename: string;
  description: string;
  source: string;
}

export const PLAYGROUND_SAMPLES: ReadonlyArray<PlaygroundSample> = [
  {
    id: 'bulk-soql-demo',
    filename: 'BulkSOQLDemo.apex',
    description: 'Single bulkified SOQL query + mock DML + debug output',
    source: `// Simulated Apex Playground (V1.7 subset)
String orgLabel = 'Nabha Sandbox';
System.debug('Running in: ' + orgLabel);

// Mock SOQL reads against in-memory Account, Contact, Case records
[SELECT Id, Name FROM Account LIMIT 5];
[SELECT Id, Subject FROM Case LIMIT 5];

// Mock DML increments the DML counter and adds a mock record
insert Account 'Cloud Horizon Demo';

List<String> tags = new List<String>();
tags.add('bulk-safe');
tags.add('governor-aware');
System.debug('Tags collected: ' + tags.size());`,
  },
  {
    id: 'soql-limit-breach',
    filename: 'GovernorLimitDemo.apex',
    description: 'Triggers simulated SOQL 101 LimitException inside a loop',
    source: `// Anti-pattern: SOQL inside a loop!
// Watch the simulator stop at SOQL query #101.
for (Integer i = 0; i < 105; i++) {
    [SELECT Id, Name FROM Account LIMIT 1];
}`,
  },
  {
    id: 'debug-variables',
    filename: 'DebugVariables.apex',
    description: 'Primitives, string concatenation, and bounded loop',
    source: `String student = 'Future Salesforce Architect';
Integer batchSize = 200;
System.debug('Welcome, ' + student);
System.debug('Default batch chunk size: ' + batchSize);

for (Integer i = 0; i < 3; i++) {
    System.debug('Processing simulated chunk #' + i);
}`,
  },
];
