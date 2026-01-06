import { KingdeeElement, api } from '@kdcloudjs/kwc';

export default class CardItem extends KingdeeElement {
  @api variant;

  get isSuccess() {
    return this.variant === 'success';
  }

  get isInfo() {
    return this.variant === 'info';
  }

  get isDanger() {
    return this.variant === 'danger';
  }

  get isWarning() {
    return this.variant === 'warning';
  }

  get variantClass() {
    const clz = ['card-item-wrapper'];
    const v = (this.variant || '').toLowerCase();
    if (v === 'success') clz.push('variant-success');
    if (v === 'info') clz.push('variant-info');
    if (v === 'danger') clz.push('variant-danger');
    if (v === 'warning') clz.push('variant-warning');
    return clz.join(' ');
  }
}