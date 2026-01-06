import { KingdeeElement, track, api } from '@kdcloudjs/kwc';
import 'kwcsalescard/cardItem';
import { doGet } from 'kingdee/api';
import { subscribe } from 'kingdee/messageService';
import { getComponentContext } from '@/index.js';

export default class App extends KingdeeElement {
  @api instanceId;
  _contextProperties = {};
  _isMasked = false;
  _showReturned = false;
  @track cardItem = [];

  @api get isMasked() {
    return this._isMasked;
  }

  set isMasked(value) {
    this._isMasked = value;
  }

  @api get showReturned() {
    return this._showReturned;
  }

  connectedCallback() {
    this._contextProperties = getComponentContext(this.instanceId);
    this._isMasked = this._contextProperties.props.properties.isEncrypt;
    this._showReturned = this._contextProperties.props.properties.showReturned;
    this.unsubscribe = subscribe(this, `${this.instanceId}__updateProps`, this.handleUpdateProps.bind(this));
    this.loadData();
  }

  renderedCallback() {
    if (this._eyeBound) return;
    this._eyeBound = true;
    const btn = this.template.querySelector('.icon-eye');
    if (btn) {
      btn.addEventListener('click', () => this.toggleMask());
    }
  }

  async loadData() {
    const data = await doGet({
      endpointConfig: {
        isv: 'kd',
        app: 'bos',
        version: 'v1',
        source: 'sample',
        sourceId: 'demo20251118',
        action: 'todayamount'
      },
      params: {
        type: this._showReturned ? '2' : '1',
      }
    });
    this.handleData(data);
  }

  handleData(data) {
    if (data && data.data) {
      this.cardItem = [];
      data.data.forEach((item) => {
        const isFinished = item[0] === '已完成';
        const isCanceled = item[0] === '已取消';
        const isWarning = item[0] === '已退货';
        this.cardItem.push({
          title: item[0],
          amount: item[1],
          variant: isFinished
            ? 'success'
            : isCanceled
              ? 'danger'
              : isWarning
                ? 'warning'
                : 'info',
          isFinished,
          isCanceled,
          isWarning,
          privateVal: item[1].substring(0, 1) + '****',
        });
      })
    }
  }

  handleUpdateProps(props) {
    this._contextProperties = getComponentContext(this.instanceId);
    if (props.properties.isEncrypt !== this._isMasked) {
        this._isMasked = props.properties.isEncrypt;
    }

    if (props.properties.showReturned !== this._showReturned) {
        this._showReturned = props.properties.showReturned;
        this.loadData();
    }
  }

  toggleMask() {
    this._isMasked = !this._isMasked;
  }
}
