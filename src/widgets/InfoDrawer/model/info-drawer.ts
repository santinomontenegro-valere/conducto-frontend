import { getInfoDrawerElement } from '../lib';

export const openInfoDrawer = () => {
  getInfoDrawerElement()?.classList.remove('translate-x-full');
};

export const closeInfoDrawer = () => {
  getInfoDrawerElement()?.classList.add('translate-x-full');
};

export const toggleInfoDrawer = () => {
  getInfoDrawerElement()?.classList.toggle('translate-x-full');
};
