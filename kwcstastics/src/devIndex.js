
import { createElement } from '@kdcloudjs/kwc';

(async () => {
    const { default: App } = await import('kwcstastics/app');
    const elm = createElement('kwcstastics-app', { is: App });
    document.body.appendChild(elm);
})();