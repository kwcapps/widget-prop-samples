
import { createElement } from '@kdcloudjs/kwc';

(async () => {
    const { default: App } = await import('kwcsalescard/app');
    const elm = createElement('kwcsalescard-app', { is: App });
    document.body.appendChild(elm);
})();