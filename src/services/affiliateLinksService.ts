import { affiliateLinks, type AffiliateLink } from '../data/travelBusinessData';
import { adminStoreKeys, readAdminData, writeAdminData } from './adminStore';

export function getLocalAffiliateLinks(): AffiliateLink[] {
  return readAdminData(adminStoreKeys.affiliates, affiliateLinks);
}

export function saveLocalAffiliateLinks(items: AffiliateLink[]): void {
  writeAdminData(adminStoreKeys.affiliates, items);
}
