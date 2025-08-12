import { Brand } from '../src/types';
import { BirdHandler } from '../src/handlers/birdHandler';
import { XiaomiHandler } from '../src/handlers/xiaomiHandler';
import { LimeHandler } from '../src/handlers/limeHandler';
import { TierHandler } from '../src/handlers/tierHandler';
import { StromerHandler } from '../src/handlers/stromerHandler';

export const BRANDS: Brand[] = [
  {
    key: 'stromer',
    name: 'Stromer',
    icon: 'bicycle-outline',
    handler: StromerHandler,
  },
  {
    key: 'bird',
    name: 'Bird',
    icon: 'airplane-outline',
    handler: BirdHandler,
  },
  {
    key: 'xiaomi',
    name: 'Xiaomi',
    icon: 'phone-portrait-outline',
    handler: XiaomiHandler,
  },
  {
    key: 'lime',
    name: 'Lime',
    icon: 'leaf-outline',
    handler: LimeHandler,
  },
  {
    key: 'tier',
    name: 'Tier',
    icon: 'car-outline',
    handler: TierHandler,
  },
  {
    key: 'voi',
    name: 'Voi',
    icon: 'flash-outline',
    handler: null, // TODO: Implement VoiHandler
  },
  {
    key: 'bolt',
    name: 'Bolt',
    icon: 'thunderstorm-outline',
    handler: null, // TODO: Implement BoltHandler
  },
];