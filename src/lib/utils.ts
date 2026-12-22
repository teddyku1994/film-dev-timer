import { createCn } from 'cn/config';

/** Without the app's own names here, cn() takes `text-note` for a colour and drops it next to another one. */
export const cn = createCn({
  extend: {
    classGroups: {
      'font-size': [
        {
          text: [
            'note',
            'control',
            'body',
            'field',
            'heading',
            'status',
            'action',
            'item',
            'sheet-title',
            'step-time',
            'title',
            'display',
          ],
        },
      ],
      'font-weight': [{ font: ['label', 'heading', 'title'] }],
      rounded: [{ rounded: ['field', 'lifted', 'panel', 'sheet', 'button'] }],
    },
  },
});
