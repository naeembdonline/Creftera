import type { Schema, Attribute } from '@strapi/strapi';

export interface OrderItem extends Schema.Component {
  collectionName: 'components_order_items';
  info: {
    displayName: 'Order Item';
    description: 'Individual product line item in a customer order';
    icon: 'shopping-cart';
  };
  attributes: {
    productName: Attribute.String &
      Attribute.Required &
      Attribute.SetMinMaxLength<{
        maxLength: 255;
      }>;
    productId: Attribute.String & Attribute.Required;
    quantity: Attribute.Integer &
      Attribute.Required &
      Attribute.SetMinMax<
        {
          min: 1;
        },
        number
      > &
      Attribute.DefaultTo<1>;
    unitPrice: Attribute.Decimal &
      Attribute.Required &
      Attribute.SetMinMax<
        {
          min: 0;
        },
        number
      > &
      Attribute.DefaultTo<0>;
    subtotalPrice: Attribute.Decimal &
      Attribute.Required &
      Attribute.SetMinMax<
        {
          min: 0;
        },
        number
      > &
      Attribute.DefaultTo<0>;
    selectedSize: Attribute.String &
      Attribute.SetMinMaxLength<{
        maxLength: 100;
      }>;
    selectedColor: Attribute.String &
      Attribute.SetMinMaxLength<{
        maxLength: 100;
      }>;
    itemNotes: Attribute.Text;
  };
}

export interface ProductColor extends Schema.Component {
  collectionName: 'components_product_colors';
  info: {
    displayName: 'Color';
    icon: 'palette';
    description: 'Product color options';
  };
  attributes: {
    name: Attribute.String & Attribute.Required;
    code: Attribute.String & Attribute.Required;
  };
}

export interface ProductCompleteTheSet extends Schema.Component {
  collectionName: 'components_product_complete_the_sets';
  info: {
    displayName: 'Complete the Set';
    description: 'Related products that complement this item for room ensembles';
    icon: 'puzzle-piece';
  };
  attributes: {
    productReference: Attribute.Relation<
      'product.complete-the-set',
      'manyToOne',
      'api::product.product'
    >;
    bundleDiscountPercent: Attribute.Integer &
      Attribute.SetMinMax<
        {
          min: 0;
          max: 100;
        },
        number
      > &
      Attribute.DefaultTo<0>;
    recommendationReason: Attribute.Enumeration<
      [
        'Style Match',
        'Color Harmony',
        'Material Pairing',
        'Room Completion',
        'Designer Pick'
      ]
    > &
      Attribute.DefaultTo<'Style Match'>;
    displayOrder: Attribute.Integer &
      Attribute.SetMinMax<
        {
          min: 0;
        },
        number
      > &
      Attribute.DefaultTo<0>;
  };
}

export interface ProductSize extends Schema.Component {
  collectionName: 'components_product_sizes';
  info: {
    displayName: 'Size';
    icon: 'expand';
    description: 'Product size options';
  };
  attributes: {
    name: Attribute.String & Attribute.Required;
  };
}

export interface ProductTieredPricing extends Schema.Component {
  collectionName: 'components_product_tiered_pricings';
  info: {
    displayName: 'Tiered Pricing';
    description: 'Bulk pricing tiers for wholesale orders';
    icon: 'layer-group';
  };
  attributes: {
    minQuantity: Attribute.Integer &
      Attribute.Required &
      Attribute.SetMinMax<
        {
          min: 1;
        },
        number
      > &
      Attribute.DefaultTo<1>;
    discountPercent: Attribute.Integer &
      Attribute.Required &
      Attribute.SetMinMax<
        {
          min: 0;
          max: 100;
        },
        number
      > &
      Attribute.DefaultTo<0>;
    pricePerUnit: Attribute.Decimal &
      Attribute.Required &
      Attribute.SetMinMax<
        {
          min: 0;
        },
        number
      > &
      Attribute.DefaultTo<0>;
    tierLabel: Attribute.String &
      Attribute.Required &
      Attribute.SetMinMaxLength<{
        maxLength: 100;
      }> &
      Attribute.DefaultTo<'Standard'>;
  };
}

export interface QuoteClientDetails extends Schema.Component {
  collectionName: 'components_quote_client_details';
  info: {
    displayName: 'Client Details';
    description: "Essential snapshot of the B2B client's business details at the time of quote request";
  };
  attributes: {
    companyName: Attribute.String;
    tradeLicenseOrVat: Attribute.String;
    countryRegion: Attribute.String;
    contactName: Attribute.String;
    contactEmail: Attribute.Email;
    contactPhone: Attribute.String;
  };
}

export interface QuoteItem extends Schema.Component {
  collectionName: 'components_quote_items';
  info: {
    displayName: 'Quote Item';
    description: 'A single product line item in a B2B quote request';
    icon: 'shopping-cart';
  };
  attributes: {
    productName: Attribute.String &
      Attribute.Required &
      Attribute.SetMinMaxLength<{
        maxLength: 255;
      }>;
    quantity: Attribute.Integer &
      Attribute.Required &
      Attribute.SetMinMax<
        {
          min: 1;
        },
        number
      > &
      Attribute.DefaultTo<1>;
    unitWholesalePrice: Attribute.Decimal &
      Attribute.Required &
      Attribute.SetMinMax<
        {
          min: 0;
        },
        number
      > &
      Attribute.DefaultTo<0>;
    subtotalPrice: Attribute.Decimal &
      Attribute.Required &
      Attribute.SetMinMax<
        {
          min: 0;
        },
        number
      > &
      Attribute.DefaultTo<0>;
    notes: Attribute.Text &
      Attribute.SetMinMaxLength<{
        maxLength: 1000;
      }>;
  };
}

export interface QuoteTaxBreakdown extends Schema.Component {
  collectionName: 'components_quote_tax_breakdowns';
  info: {
    displayName: 'Tax Breakdown';
    description: 'Tax and VAT calculation details for international quotes';
    icon: 'calculator';
  };
  attributes: {
    country: Attribute.String &
      Attribute.Required &
      Attribute.SetMinMaxLength<{
        maxLength: 100;
      }>;
    taxRate: Attribute.String &
      Attribute.Required &
      Attribute.SetMinMaxLength<{
        maxLength: 50;
      }> &
      Attribute.DefaultTo<'0%'>;
    taxLabel: Attribute.String &
      Attribute.Required &
      Attribute.SetMinMaxLength<{
        maxLength: 100;
      }> &
      Attribute.DefaultTo<'Standard Tax'>;
    taxCode: Attribute.String &
      Attribute.Required &
      Attribute.SetMinMaxLength<{
        maxLength: 20;
      }> &
      Attribute.DefaultTo<'STD-TAX'>;
    subtotalAmount: Attribute.Decimal &
      Attribute.Required &
      Attribute.SetMinMax<
        {
          min: 0;
        },
        number
      > &
      Attribute.DefaultTo<0>;
    taxAmount: Attribute.Decimal &
      Attribute.Required &
      Attribute.SetMinMax<
        {
          min: 0;
        },
        number
      > &
      Attribute.DefaultTo<0>;
    finalTotalWithTax: Attribute.Decimal &
      Attribute.Required &
      Attribute.SetMinMax<
        {
          min: 0;
        },
        number
      > &
      Attribute.DefaultTo<0>;
  };
}

declare module '@strapi/types' {
  export module Shared {
    export interface Components {
      'order.item': OrderItem;
      'product.color': ProductColor;
      'product.complete-the-set': ProductCompleteTheSet;
      'product.size': ProductSize;
      'product.tiered-pricing': ProductTieredPricing;
      'quote.client-details': QuoteClientDetails;
      'quote.item': QuoteItem;
      'quote.tax-breakdown': QuoteTaxBreakdown;
    }
  }
}
