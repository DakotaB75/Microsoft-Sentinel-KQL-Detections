// Builds deploy/azuredeploy.json from the rules in detections/. Run: npm run build
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { load } from 'js-yaml';

const root = new URL('../', import.meta.url);
const isoDuration = text => {
  const [, amount, unit] = text.match(/^(\d+)([hd])$/) ?? (() => { throw new Error('Unknown duration: ' + text); })();
  const hours = unit === 'd' ? amount * 24 : +amount, days = Math.floor(hours / 24), rest = hours % 24;
  return 'P' + (days ? days + 'D' : '') + (rest ? `T${rest}H` : '');
};
const operators = { gt: 'GreaterThan', lt: 'LessThan', eq: 'Equal', ne: 'NotEqual' };

const resources = readdirSync(new URL('detections/', root)).filter(f => f.endsWith('.yaml')).sort().map(file => {
  const rule = load(readFileSync(new URL('detections/' + file, root), 'utf8').replace(/\r\n/g, '\n'));
  return {
    type: 'Microsoft.SecurityInsights/alertRules',
    apiVersion: '2025-09-01',
    scope: "[resourceId('Microsoft.OperationalInsights/workspaces', parameters('workspaceName'))]",
    name: rule.id,
    kind: rule.kind,
    properties: {
      displayName: rule.name,
      description: rule.description.trim(),
      severity: rule.severity,
      enabled: "[parameters('enableRules')]",
      query: rule.query.trimEnd(),
      queryFrequency: isoDuration(rule.queryFrequency),
      queryPeriod: isoDuration(rule.queryPeriod),
      triggerOperator: operators[rule.triggerOperator],
      triggerThreshold: rule.triggerThreshold,
      suppressionEnabled: false,
      suppressionDuration: 'PT5H',
      tactics: rule.tactics,
      // The stable API accepts techniques only. Sub-techniques stay in the YAML and the guides.
      techniques: [...new Set(rule.relevantTechniques.map(t => t.split('.')[0]))],
      entityMappings: rule.entityMappings,
      incidentConfiguration: { createIncident: true }
    }
  };
});

writeFileSync(new URL('deploy/azuredeploy.json', root), JSON.stringify({
  $schema: 'https://schema.management.azure.com/schemas/2019-04-01/deploymentTemplate.json#',
  contentVersion: '1.0.0.0',
  parameters: {
    workspaceName: { type: 'string', metadata: { description: 'Log Analytics workspace with Microsoft Sentinel enabled, in the selected resource group.' } },
    enableRules: { type: 'bool', defaultValue: false, metadata: { description: 'Keep false to install the rules turned off, review them, and turn them on one by one.' } }
  },
  resources
}, null, 2) + '\n');
console.log(`OK: ${resources.length} rules in deploy/azuredeploy.json`);
