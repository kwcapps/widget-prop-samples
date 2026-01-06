
import { createElement } from '@kdcloudjs/kwc';

(async () => {
    const { default: App } = await import('kwcbanner/app');
    const elm = createElement('kwcbanner-app', { is: App });
    document.body.appendChild(elm);
})();