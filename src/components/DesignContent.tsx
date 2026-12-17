import {createContext,useContext} from 'react';
import {STRINGS,formatCost} from '../data/i18n';
import {CATEGORIES} from '../data/categories';
export const DesignContent=createContext({strings:STRINGS,categories:CATEGORIES,fixture:false,formatCost});
export const useDesignContent=()=>useContext(DesignContent);
