import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
  cloudSignature,
  determineAutoSyncAction,
  localSignature,
  normalize,
  type CloudBackup,
} from './autoSync';
import type { TravelHistory } from '@/models/TravelRecord';

describe('Auto-Sync Logic', () => {
  test('normalize trims and lowercases string', () => {
    assert.equal(normalize(' Ukraine '), 'ukraine');
  });

  test('localSignature and cloudSignature return matching JSON for equivalent travel records', () => {
    const history: TravelHistory = {
      UKR: {
        countryCode: 'UKR',
        countryName: 'Ukraine',
        flag: '🇺🇦',
        isVisited: true,
        cities: [{ id: '1', name: 'Kyiv', month: '2023-05' }],
      },
    };

    const backup: CloudBackup = {
      countries: [{ id: 101, title: 'Ukraine', isVisited: true }],
      cities: [{ id: 201, parentId: 101, name: 'Kyiv', month: '2023-05' }],
    };

    assert.equal(localSignature(history), cloudSignature(backup));
  });

  test('determineAutoSyncAction identifies RESTORE when local is empty and cloud has data', () => {
    const action = determineAutoSyncAction({
      hasLocalData: false,
      hasCloudData: true,
      hasConflict: false,
      isSubscriptionActive: true,
    });
    assert.equal(action, 'RESTORE');
  });

  test('determineAutoSyncAction identifies BACKUP when local has data, cloud is empty, and subscription is active', () => {
    const action = determineAutoSyncAction({
      hasLocalData: true,
      hasCloudData: false,
      hasConflict: false,
      isSubscriptionActive: true,
    });
    assert.equal(action, 'BACKUP');
  });

  test('determineAutoSyncAction identifies NONE_NO_SUBSCRIPTION when local has data, cloud is empty, but subscription is inactive', () => {
    const action = determineAutoSyncAction({
      hasLocalData: true,
      hasCloudData: false,
      hasConflict: false,
      isSubscriptionActive: false,
    });
    assert.equal(action, 'NONE_NO_SUBSCRIPTION');
  });

  test('determineAutoSyncAction identifies NONE_IN_SYNC when both have data and signatures match', () => {
    const action = determineAutoSyncAction({
      hasLocalData: true,
      hasCloudData: true,
      hasConflict: false,
      isSubscriptionActive: true,
    });
    assert.equal(action, 'NONE_IN_SYNC');
  });

  test('determineAutoSyncAction identifies NONE_CONFLICT when both have data and signatures conflict', () => {
    const action = determineAutoSyncAction({
      hasLocalData: true,
      hasCloudData: true,
      hasConflict: true,
      isSubscriptionActive: true,
    });
    assert.equal(action, 'NONE_CONFLICT');
  });

  test('determineAutoSyncAction identifies NONE_EMPTY when both local and cloud are empty', () => {
    const action = determineAutoSyncAction({
      hasLocalData: false,
      hasCloudData: false,
      hasConflict: false,
      isSubscriptionActive: true,
    });
    assert.equal(action, 'NONE_EMPTY');
  });
});
