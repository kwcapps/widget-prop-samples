import { KingdeeElement, api } from '@kdcloudjs/kwc';
import { loadScript } from 'kingdee/platformResourceLoader';
import { doGet } from 'kingdee/api';
import { subscribe } from 'kingdee/messageService';
import { getComponentContext } from '@/index.js';

export default class App extends KingdeeElement {
  @api instanceId;
  _title = '渠道';
  _contextProperties = {};

  _dimension = '0'; // type: 0, 渠道; 1, 客户

  @api get title() {
    return this._title;
  }

  connectedCallback() {
    this.data = [60000, 25000, 15000];
    this.max = 60000;
    this._contextProperties = getComponentContext(this.instanceId);
    this._dimension = this._contextProperties.props.properties.dimension;
    this._title = this._dimension === '0' || !this._dimension ? '渠道' : '客户';
    this.unsubscribe = subscribe(this, `${this.instanceId}__updateProps`, this.handleUpdateProps.bind(this));
  }

  renderedCallback() {
    if (this._chartInited) return;
    this._chartInited = true;
    this.initChart();
  }

  initChart() {
    loadScript(null, 'https://cdn.jsdelivr.net/npm/echarts@6.0.0/dist/echarts.min.js').then(async () => {
      const data = await doGet({
        endpointConfig: {
          isv: 'kd',
          app: 'bos',
          version: 'v1',
          source: 'sample',
          sourceId: 'demo20251118',
          action: 'allamount'
        },
        params: {
          type: this._dimension === '0' || !this._dimension ? '1' : '2',
        }
      });
      if (!data || !data.data || data.data.length === 0) {
        return;
      }
      const title = data.data.map(item => item[0]);
      this.data = data.data.map(item => {
        const d = item[1].replace('￥', '').replace(/,/g, '');
        return Number(d);
      });
      this.max = Math.max(...this.data) * 1.2;

      const el = this.template.querySelector('.chart-host');
      if (!el) return;
      const echarts = window.echarts || globalThis.echarts;
      if (!echarts) return;
      this.chart = echarts.init(el);
      const colors = ['#639cff', '#639cff', '#3ac7b7'];
      const option = {
        grid: { left: 40, right: 20, top: 20, bottom: 40 },
        xAxis: {
          type: 'category',
          data: title,
          axisTick: { show: false },
          axisLine: { lineStyle: { color: '#777' } },
          axisLabel: { color: '#666', fontSize: 12 }
        },
      yAxis: {
        type: 'value',
        min: 0,
        max: this.max,
        interval: 15000,
        axisLine: { show: true, lineStyle: { color: '#777' } },
        axisTick: { show: false },
        splitNumber: 4,
        splitLine: { show: true, lineStyle: { type: 'dashed', color: '#e9e9e9' } },
        axisLabel: {
          color: '#666',
          formatter: (v) => `¥${(v / 1000).toFixed(1)}k`
        }
      },
        series: [
          {
            type: 'bar',
            data: this.data,
            barWidth: 60,
            itemStyle: {
              borderRadius: [10, 10, 0, 0],
              color: (p) => colors[p.dataIndex]
            }
          }
        ]
      };
      this.chart.setOption(option);
      this._resize = () => { this.chart && this.chart.resize(); };
      window.addEventListener('resize', this._resize);
    })
  }

  handleUpdateProps(props) {
    if (props.properties.dimension !== this._dimension) {
      this._dimension = props.properties.dimension;
      this._title = this._dimension === '0' || !this._dimension ? '渠道' : '客户';
      this.initChart();
    }
  }

  disconnectedCallback() {
    if (this.chart) {
      this.chart.dispose();
      this.chart = null;
    }

    if (this._resize) {
      window.removeEventListener('resize', this._resize);
      this._resize = null;
    }

    if (this.unsubscribe) {
      this.unsubscribe();
      this.unsubscribe = null;
    }
  }
}
