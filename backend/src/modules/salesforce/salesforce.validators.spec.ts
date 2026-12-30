import { BadRequestException } from '@nestjs/common';
import {
  DEFAULT_SOQL_LIMIT,
  parseAndValidateScopes,
  validateReadOnlySoql,
  validateSalesforceUrl,
  validateSObjectName,
} from './salesforce.validators';

describe('salesforce.validators', () => {
  it('allows least-privilege scopes and rejects broad scopes like full', () => {
    expect(parseAndValidateScopes('api refresh_token openid')).toEqual([
      'api',
      'refresh_token',
      'openid',
    ]);
    expect(() => parseAndValidateScopes('full refresh_token')).toThrow(
      /Disallowed Salesforce OAuth scope/i,
    );
    expect(() => parseAndValidateScopes('')).toThrow();
  });

  it('accepts only HTTPS official Salesforce hosts', () => {
    expect(validateSalesforceUrl('https://login.salesforce.com/services')).toBe(
      'https://login.salesforce.com',
    );
    expect(
      validateSalesforceUrl('https://my-dev-ed.my.salesforce.com'),
    ).toBe('https://my-dev-ed.my.salesforce.com');

    expect(() =>
      validateSalesforceUrl('http://login.salesforce.com'),
    ).toThrow(BadRequestException);
    expect(() =>
      validateSalesforceUrl('https://evil.example.com'),
    ).toThrow(BadRequestException);
    expect(() =>
      validateSalesforceUrl('https://salesforce.com.evil.com'),
    ).toThrow(BadRequestException);
  });

  it('validates SObject API names strictly', () => {
    expect(validateSObjectName('Account')).toBe('Account');
    expect(validateSObjectName('Custom_Object__c')).toBe('Custom_Object__c');
    expect(() => validateSObjectName('../limits')).toThrow(BadRequestException);
    expect(() => validateSObjectName('Account;DROP')).toThrow(
      BadRequestException,
    );
  });

  it('validates read-only SOQL queries and caps rows when LIMIT is omitted', () => {
    expect(validateReadOnlySoql('SELECT Id, Name FROM Account')).toBe(
      `SELECT Id, Name FROM Account LIMIT ${DEFAULT_SOQL_LIMIT}`,
    );
    expect(
      validateReadOnlySoql('SELECT Id FROM Contact LIMIT 10'),
    ).toBe('SELECT Id FROM Contact LIMIT 10');

    expect(() =>
      validateReadOnlySoql('DELETE FROM Account'),
    ).toThrow(BadRequestException);
    expect(() =>
      validateReadOnlySoql('SELECT Id FROM Account; SELECT Id FROM User'),
    ).toThrow(BadRequestException);
    expect(() =>
      validateReadOnlySoql('SELECT Id FROM Account -- comment'),
    ).toThrow(BadRequestException);
    expect(() =>
      validateReadOnlySoql('SELECT Id FROM Account UPDATE TRACKING'),
    ).toThrow(BadRequestException);
  });
});
