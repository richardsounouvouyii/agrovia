import listingFanesImg from '@/assets/images/listing-fanes-arachide.jpg';
import listingFumierBrutImg from '@/assets/images/listing-fumier-brut-parc.jpg';
import listingFumierSacsImg from '@/assets/images/listing-fumier-sacs.jpg';
import listingSousProduitsImg from '@/assets/images/listing-sous-produits.jpg';
import listingTigesMaisImg from '@/assets/images/listing-tiges-mais.jpg';
import serviceCompostImg from '@/assets/images/service-compost-benin.jpg';
import type { ProductImageKey } from '@/types/domain';

const PRODUCT_IMAGE_MAP: Record<ProductImageKey, string> = {
  fanes_arachide: listingFanesImg,
  tiges_mais: listingTigesMaisImg,
  fumier_sacs: listingFumierSacsImg,
  compost_vrac: serviceCompostImg,
  sous_produits: listingSousProduitsImg,
  fumier_brut_parc: listingFumierBrutImg,
};

export function getProductImageSrc(key: ProductImageKey): string {
  return PRODUCT_IMAGE_MAP[key];
}

export function getProductImagePositionClass(key: ProductImageKey): string | undefined {
  return key === 'compost_vrac' ? 'object-top' : undefined;
}

