import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Phone, AlertCircle, ChevronDown } from 'lucide-react';

export interface PhoneInputProps {
  label?: string;
  name?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  helperText?: string;
  className?: string;
  countryCode?: string;
  showCountryCode?: boolean;
  validateOnBlur?: boolean;
  validateOnChange?: boolean;
  allowCountrySelection?: boolean;
}

// Country codes with their phone number patterns
export const COUNTRY_CODES = [
  { code: '+1', country: 'US/Canada', flag: '🇺🇸', pattern: /^(\+1\s?)?(\([0-9]{3}\)|[0-9]{3})[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+44', country: 'United Kingdom', flag: '🇬🇧', pattern: /^(\+44\s?)?[0-9]{2,4}[\s\-]?[0-9]{3,4}[\s\-]?[0-9]{3,4}$/ },
  { code: '+49', country: 'Germany', flag: '🇩🇪', pattern: /^(\+49\s?)?[0-9]{2,4}[\s\-]?[0-9]{3,4}[\s\-]?[0-9]{3,4}$/ },
  { code: '+33', country: 'France', flag: '🇫🇷', pattern: /^(\+33\s?)?[0-9]{1,2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/ },
  { code: '+39', country: 'Italy', flag: '🇮🇹', pattern: /^(\+39\s?)?[0-9]{2,4}[\s\-]?[0-9]{3,4}[\s\-]?[0-9]{3,4}$/ },
  { code: '+34', country: 'Spain', flag: '🇪🇸', pattern: /^(\+34\s?)?[0-9]{2,3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+31', country: 'Netherlands', flag: '🇳🇱', pattern: /^(\+31\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+46', country: 'Sweden', flag: '🇸🇪', pattern: /^(\+46\s?)?[0-9]{2,3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+47', country: 'Norway', flag: '🇳🇴', pattern: /^(\+47\s?)?[0-9]{2,3}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/ },
  { code: '+45', country: 'Denmark', flag: '🇩🇰', pattern: /^(\+45\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/ },
  { code: '+41', country: 'Switzerland', flag: '🇨🇭', pattern: /^(\+41\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/ },
  { code: '+43', country: 'Austria', flag: '🇦🇹', pattern: /^(\+43\s?)?[0-9]{3,4}[\s\-]?[0-9]{3,4}[\s\-]?[0-9]{3,4}$/ },
  { code: '+32', country: 'Belgium', flag: '🇧🇪', pattern: /^(\+32\s?)?[0-9]{2,3}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/ },
  { code: '+351', country: 'Portugal', flag: '🇵🇹', pattern: /^(\+351\s?)?[0-9]{3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+353', country: 'Ireland', flag: '🇮🇪', pattern: /^(\+353\s?)?[0-9]{2,3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+358', country: 'Finland', flag: '🇫🇮', pattern: /^(\+358\s?)?[0-9]{2,3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+48', country: 'Poland', flag: '🇵🇱', pattern: /^(\+48\s?)?[0-9]{3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+420', country: 'Czech Republic', flag: '🇨🇿', pattern: /^(\+420\s?)?[0-9]{3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+36', country: 'Hungary', flag: '🇭🇺', pattern: /^(\+36\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+40', country: 'Romania', flag: '🇷🇴', pattern: /^(\+40\s?)?[0-9]{3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+359', country: 'Bulgaria', flag: '🇧🇬', pattern: /^(\+359\s?)?[0-9]{2,3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+385', country: 'Croatia', flag: '🇭🇷', pattern: /^(\+385\s?)?[0-9]{2,3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+386', country: 'Slovenia', flag: '🇸🇮', pattern: /^(\+386\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+421', country: 'Slovakia', flag: '🇸🇰', pattern: /^(\+421\s?)?[0-9]{3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+370', country: 'Lithuania', flag: '🇱🇹', pattern: /^(\+370\s?)?[0-9]{3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+371', country: 'Latvia', flag: '🇱🇻', pattern: /^(\+371\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+372', country: 'Estonia', flag: '🇪🇪', pattern: /^(\+372\s?)?[0-9]{3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+81', country: 'Japan', flag: '🇯🇵', pattern: /^(\+81\s?)?[0-9]{2,4}[\s\-]?[0-9]{4}[\s\-]?[0-9]{4}$/ },
  { code: '+82', country: 'South Korea', flag: '🇰🇷', pattern: /^(\+82\s?)?[0-9]{2,3}[\s\-]?[0-9]{3,4}[\s\-]?[0-9]{4}$/ },
  { code: '+86', country: 'China', flag: '🇨🇳', pattern: /^(\+86\s?)?[0-9]{3}[\s\-]?[0-9]{4}[\s\-]?[0-9]{4}$/ },
  { code: '+91', country: 'India', flag: '🇮🇳', pattern: /^(\+91\s?)?[0-9]{5}[\s\-]?[0-9]{5}$/ },
  { code: '+61', country: 'Australia', flag: '🇦🇺', pattern: /^(\+61\s?)?[0-9]{2}[\s\-]?[0-9]{4}[\s\-]?[0-9]{4}$/ },
  { code: '+64', country: 'New Zealand', flag: '🇳🇿', pattern: /^(\+64\s?)?[0-9]{2,3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+55', country: 'Brazil', flag: '🇧🇷', pattern: /^(\+55\s?)?[0-9]{2}[\s\-]?[0-9]{4,5}[\s\-]?[0-9]{4}$/ },
  { code: '+52', country: 'Mexico', flag: '🇲🇽', pattern: /^(\+52\s?)?[0-9]{2,3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+54', country: 'Argentina', flag: '🇦🇷', pattern: /^(\+54\s?)?[0-9]{2,4}[\s\-]?[0-9]{3,4}[\s\-]?[0-9]{4}$/ },
  { code: '+56', country: 'Chile', flag: '🇨🇱', pattern: /^(\+56\s?)?[0-9]{1,2}[\s\-]?[0-9]{4}[\s\-]?[0-9]{4}$/ },
  { code: '+57', country: 'Colombia', flag: '🇨🇴', pattern: /^(\+57\s?)?[0-9]{3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+51', country: 'Peru', flag: '🇵🇪', pattern: /^(\+51\s?)?[0-9]{2,3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+58', country: 'Venezuela', flag: '🇻🇪', pattern: /^(\+58\s?)?[0-9]{3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+27', country: 'South Africa', flag: '🇿🇦', pattern: /^(\+27\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+234', country: 'Nigeria', flag: '🇳🇬', pattern: /^(\+234\s?)?[0-9]{3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+20', country: 'Egypt', flag: '🇪🇬', pattern: /^(\+20\s?)?[0-9]{2}[\s\-]?[0-9]{4}[\s\-]?[0-9]{4}$/ },
  { code: '+212', country: 'Morocco', flag: '🇲🇦', pattern: /^(\+212\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+213', country: 'Algeria', flag: '🇩🇿', pattern: /^(\+213\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+216', country: 'Tunisia', flag: '🇹🇳', pattern: /^(\+216\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+218', country: 'Libya', flag: '🇱🇾', pattern: /^(\+218\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+220', country: 'Gambia', flag: '🇬🇲', pattern: /^(\+220\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+221', country: 'Senegal', flag: '🇸🇳', pattern: /^(\+221\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+222', country: 'Mauritania', flag: '🇲🇷', pattern: /^(\+222\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+223', country: 'Mali', flag: '🇲🇱', pattern: /^(\+223\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/ },
  { code: '+224', country: 'Guinea', flag: '🇬🇳', pattern: /^(\+224\s?)?[0-9]{3}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/ },
  { code: '+225', country: 'Ivory Coast', flag: '🇨🇮', pattern: /^(\+225\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/ },
  { code: '+226', country: 'Burkina Faso', flag: '🇧🇫', pattern: /^(\+226\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/ },
  { code: '+227', country: 'Niger', flag: '🇳🇪', pattern: /^(\+227\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/ },
  { code: '+228', country: 'Togo', flag: '🇹🇬', pattern: /^(\+228\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/ },
  { code: '+229', country: 'Benin', flag: '🇧🇯', pattern: /^(\+229\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/ },
  { code: '+230', country: 'Mauritius', flag: '🇲🇺', pattern: /^(\+230\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+231', country: 'Liberia', flag: '🇱🇷', pattern: /^(\+231\s?)?[0-9]{3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+232', country: 'Sierra Leone', flag: '🇸🇱', pattern: /^(\+232\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+233', country: 'Ghana', flag: '🇬🇭', pattern: /^(\+233\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+235', country: 'Chad', flag: '🇹🇩', pattern: /^(\+235\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/ },
  { code: '+236', country: 'Central African Republic', flag: '🇨🇫', pattern: /^(\+236\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/ },
  { code: '+237', country: 'Cameroon', flag: '🇨🇲', pattern: /^(\+237\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/ },
  { code: '+238', country: 'Cape Verde', flag: '🇨🇻', pattern: /^(\+238\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+239', country: 'São Tomé and Príncipe', flag: '🇸🇹', pattern: /^(\+239\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+240', country: 'Equatorial Guinea', flag: '🇬🇶', pattern: /^(\+240\s?)?[0-9]{3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+241', country: 'Gabon', flag: '🇬🇦', pattern: /^(\+241\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/ },
  { code: '+242', country: 'Republic of the Congo', flag: '🇨🇬', pattern: /^(\+242\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/ },
  { code: '+243', country: 'Democratic Republic of the Congo', flag: '🇨🇩', pattern: /^(\+243\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/ },
  { code: '+244', country: 'Angola', flag: '🇦🇴', pattern: /^(\+244\s?)?[0-9]{3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+245', country: 'Guinea-Bissau', flag: '🇬🇼', pattern: /^(\+245\s?)?[0-9]{3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+246', country: 'British Indian Ocean Territory', flag: '🇮🇴', pattern: /^(\+246\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+248', country: 'Seychelles', flag: '🇸🇨', pattern: /^(\+248\s?)?[0-9]{3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+249', country: 'Sudan', flag: '🇸🇩', pattern: /^(\+249\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+250', country: 'Rwanda', flag: '🇷🇼', pattern: /^(\+250\s?)?[0-9]{3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+251', country: 'Ethiopia', flag: '🇪🇹', pattern: /^(\+251\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+252', country: 'Somalia', flag: '🇸🇴', pattern: /^(\+252\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+253', country: 'Djibouti', flag: '🇩🇯', pattern: /^(\+253\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/ },
  { code: '+254', country: 'Kenya', flag: '🇰🇪', pattern: /^(\+254\s?)?[0-9]{3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+255', country: 'Tanzania', flag: '🇹🇿', pattern: /^(\+255\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+256', country: 'Uganda', flag: '🇺🇬', pattern: /^(\+256\s?)?[0-9]{3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+257', country: 'Burundi', flag: '🇧🇮', pattern: /^(\+257\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/ },
  { code: '+258', country: 'Mozambique', flag: '🇲🇿', pattern: /^(\+258\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+260', country: 'Zambia', flag: '🇿🇲', pattern: /^(\+260\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+261', country: 'Madagascar', flag: '🇲🇬', pattern: /^(\+261\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/ },
  { code: '+262', country: 'Réunion', flag: '🇷🇪', pattern: /^(\+262\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/ },
  { code: '+263', country: 'Zimbabwe', flag: '🇿🇼', pattern: /^(\+263\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+264', country: 'Namibia', flag: '🇳🇦', pattern: /^(\+264\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+265', country: 'Malawi', flag: '🇲🇼', pattern: /^(\+265\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+266', country: 'Lesotho', flag: '🇱🇸', pattern: /^(\+266\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+267', country: 'Botswana', flag: '🇧🇼', pattern: /^(\+267\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+268', country: 'Swaziland', flag: '🇸🇿', pattern: /^(\+268\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+269', country: 'Comoros', flag: '🇰🇲', pattern: /^(\+269\s?)?[0-9]{3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+290', country: 'Saint Helena', flag: '🇸🇭', pattern: /^(\+290\s?)?[0-9]{4}$/ },
  { code: '+291', country: 'Eritrea', flag: '🇪🇷', pattern: /^(\+291\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+297', country: 'Aruba', flag: '🇦🇼', pattern: /^(\+297\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+298', country: 'Faroe Islands', flag: '🇫🇴', pattern: /^(\+298\s?)?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+299', country: 'Greenland', flag: '🇬🇱', pattern: /^(\+299\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/ },
  { code: '+350', country: 'Gibraltar', flag: '🇬🇮', pattern: /^(\+350\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+351', country: 'Portugal', flag: '🇵🇹', pattern: /^(\+351\s?)?[0-9]{3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+352', country: 'Luxembourg', flag: '🇱🇺', pattern: /^(\+352\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/ },
  { code: '+353', country: 'Ireland', flag: '🇮🇪', pattern: /^(\+353\s?)?[0-9]{2,3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+354', country: 'Iceland', flag: '🇮🇸', pattern: /^(\+354\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+355', country: 'Albania', flag: '🇦🇱', pattern: /^(\+355\s?)?[0-9]{2,3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+356', country: 'Malta', flag: '🇲🇹', pattern: /^(\+356\s?)?[0-9]{4}[\s\-]?[0-9]{4}$/ },
  { code: '+357', country: 'Cyprus', flag: '🇨🇾', pattern: /^(\+357\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+358', country: 'Finland', flag: '🇫🇮', pattern: /^(\+358\s?)?[0-9]{2,3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+359', country: 'Bulgaria', flag: '🇧🇬', pattern: /^(\+359\s?)?[0-9]{2,3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+370', country: 'Lithuania', flag: '🇱🇹', pattern: /^(\+370\s?)?[0-9]{3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+371', country: 'Latvia', flag: '🇱🇻', pattern: /^(\+371\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+372', country: 'Estonia', flag: '🇪🇪', pattern: /^(\+372\s?)?[0-9]{3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+373', country: 'Moldova', flag: '🇲🇩', pattern: /^(\+373\s?)?[0-9]{3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+374', country: 'Armenia', flag: '🇦🇲', pattern: /^(\+374\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+375', country: 'Belarus', flag: '🇧🇾', pattern: /^(\+375\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+376', country: 'Andorra', flag: '🇦🇩', pattern: /^(\+376\s?)?[0-9]{3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+377', country: 'Monaco', flag: '🇲🇨', pattern: /^(\+377\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/ },
  { code: '+378', country: 'San Marino', flag: '🇸🇲', pattern: /^(\+378\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/ },
  { code: '+380', country: 'Ukraine', flag: '🇺🇦', pattern: /^(\+380\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+381', country: 'Serbia', flag: '🇷🇸', pattern: /^(\+381\s?)?[0-9]{2,3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+382', country: 'Montenegro', flag: '🇲🇪', pattern: /^(\+382\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+383', country: 'Kosovo', flag: '🇽🇰', pattern: /^(\+383\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+385', country: 'Croatia', flag: '🇭🇷', pattern: /^(\+385\s?)?[0-9]{2,3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+386', country: 'Slovenia', flag: '🇸🇮', pattern: /^(\+386\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+387', country: 'Bosnia and Herzegovina', flag: '🇧🇦', pattern: /^(\+387\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+389', country: 'North Macedonia', flag: '🇲🇰', pattern: /^(\+389\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+420', country: 'Czech Republic', flag: '🇨🇿', pattern: /^(\+420\s?)?[0-9]{3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+421', country: 'Slovakia', flag: '🇸🇰', pattern: /^(\+421\s?)?[0-9]{3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+423', country: 'Liechtenstein', flag: '🇱🇮', pattern: /^(\+423\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+500', country: 'Falkland Islands', flag: '🇫🇰', pattern: /^(\+500\s?)?[0-9]{5}$/ },
  { code: '+501', country: 'Belize', flag: '🇧🇿', pattern: /^(\+501\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+502', country: 'Guatemala', flag: '🇬🇹', pattern: /^(\+502\s?)?[0-9]{4}[\s\-]?[0-9]{4}$/ },
  { code: '+503', country: 'El Salvador', flag: '🇸🇻', pattern: /^(\+503\s?)?[0-9]{4}[\s\-]?[0-9]{4}$/ },
  { code: '+504', country: 'Honduras', flag: '🇭🇳', pattern: /^(\+504\s?)?[0-9]{4}[\s\-]?[0-9]{4}$/ },
  { code: '+505', country: 'Nicaragua', flag: '🇳🇮', pattern: /^(\+505\s?)?[0-9]{4}[\s\-]?[0-9]{4}$/ },
  { code: '+506', country: 'Costa Rica', flag: '🇨🇷', pattern: /^(\+506\s?)?[0-9]{4}[\s\-]?[0-9]{4}$/ },
  { code: '+507', country: 'Panama', flag: '🇵🇦', pattern: /^(\+507\s?)?[0-9]{4}[\s\-]?[0-9]{4}$/ },
  { code: '+508', country: 'Saint Pierre and Miquelon', flag: '🇵🇲', pattern: /^(\+508\s?)?[0-9]{3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+509', country: 'Haiti', flag: '🇭🇹', pattern: /^(\+509\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/ },
  { code: '+590', country: 'Guadeloupe', flag: '🇬🇵', pattern: /^(\+590\s?)?[0-9]{3}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/ },
  { code: '+591', country: 'Bolivia', flag: '🇧🇴', pattern: /^(\+591\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+592', country: 'Guyana', flag: '🇬🇾', pattern: /^(\+592\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+593', country: 'Ecuador', flag: '🇪🇨', pattern: /^(\+593\s?)?[0-9]{2,3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+594', country: 'French Guiana', flag: '🇬🇫', pattern: /^(\+594\s?)?[0-9]{3}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/ },
  { code: '+595', country: 'Paraguay', flag: '🇵🇾', pattern: /^(\+595\s?)?[0-9]{2,3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+596', country: 'Martinique', flag: '🇲🇶', pattern: /^(\+596\s?)?[0-9]{3}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/ },
  { code: '+597', country: 'Suriname', flag: '🇸🇷', pattern: /^(\+597\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+598', country: 'Uruguay', flag: '🇺🇾', pattern: /^(\+598\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+599', country: 'Netherlands Antilles', flag: '🇳🇱', pattern: /^(\+599\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+670', country: 'East Timor', flag: '🇹🇱', pattern: /^(\+670\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+672', country: 'Australian External Territories', flag: '🇦🇺', pattern: /^(\+672\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+673', country: 'Brunei', flag: '🇧🇳', pattern: /^(\+673\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+674', country: 'Nauru', flag: '🇳🇷', pattern: /^(\+674\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+675', country: 'Papua New Guinea', flag: '🇵🇬', pattern: /^(\+675\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+676', country: 'Tonga', flag: '🇹🇴', pattern: /^(\+676\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+677', country: 'Solomon Islands', flag: '🇸🇧', pattern: /^(\+677\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+678', country: 'Vanuatu', flag: '🇻🇺', pattern: /^(\+678\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+679', country: 'Fiji', flag: '🇫🇯', pattern: /^(\+679\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+680', country: 'Palau', flag: '🇵🇼', pattern: /^(\+680\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+681', country: 'Wallis and Futuna', flag: '🇼🇫', pattern: /^(\+681\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+682', country: 'Cook Islands', flag: '🇨🇰', pattern: /^(\+682\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+683', country: 'Niue', flag: '🇳🇺', pattern: /^(\+683\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+684', country: 'American Samoa', flag: '🇦🇸', pattern: /^(\+684\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+685', country: 'Samoa', flag: '🇼🇸', pattern: /^(\+685\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+686', country: 'Kiribati', flag: '🇰🇮', pattern: /^(\+686\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+687', country: 'New Caledonia', flag: '🇳🇨', pattern: /^(\+687\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+688', country: 'Tuvalu', flag: '🇹🇻', pattern: /^(\+688\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+689', country: 'French Polynesia', flag: '🇵🇫', pattern: /^(\+689\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+690', country: 'Tokelau', flag: '🇹🇰', pattern: /^(\+690\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+691', country: 'Micronesia', flag: '🇫🇲', pattern: /^(\+691\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+692', country: 'Marshall Islands', flag: '🇲🇭', pattern: /^(\+692\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+850', country: 'North Korea', flag: '🇰🇵', pattern: /^(\+850\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+852', country: 'Hong Kong', flag: '🇭🇰', pattern: /^(\+852\s?)?[0-9]{4}[\s\-]?[0-9]{4}$/ },
  { code: '+853', country: 'Macau', flag: '🇲🇴', pattern: /^(\+853\s?)?[0-9]{4}[\s\-]?[0-9]{4}$/ },
  { code: '+855', country: 'Cambodia', flag: '🇰🇭', pattern: /^(\+855\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+856', country: 'Laos', flag: '🇱🇦', pattern: /^(\+856\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+880', country: 'Bangladesh', flag: '🇧🇩', pattern: /^(\+880\s?)?[0-9]{4}[\s\-]?[0-9]{6}$/ },
  { code: '+886', country: 'Taiwan', flag: '🇹🇼', pattern: /^(\+886\s?)?[0-9]{2,3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+960', country: 'Maldives', flag: '🇲🇻', pattern: /^(\+960\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+961', country: 'Lebanon', flag: '🇱🇧', pattern: /^(\+961\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+962', country: 'Jordan', flag: '🇯🇴', pattern: /^(\+962\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+963', country: 'Syria', flag: '🇸🇾', pattern: /^(\+963\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+964', country: 'Iraq', flag: '🇮🇶', pattern: /^(\+964\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+965', country: 'Kuwait', flag: '🇰🇼', pattern: /^(\+965\s?)?[0-9]{4}[\s\-]?[0-9]{4}$/ },
  { code: '+966', country: 'Saudi Arabia', flag: '🇸🇦', pattern: /^(\+966\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+967', country: 'Yemen', flag: '🇾🇪', pattern: /^(\+967\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+968', country: 'Oman', flag: '🇴🇲', pattern: /^(\+968\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+970', country: 'Palestine', flag: '🇵🇸', pattern: /^(\+970\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+971', country: 'United Arab Emirates', flag: '🇦🇪', pattern: /^(\+971\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+972', country: 'Israel', flag: '🇮🇱', pattern: /^(\+972\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+973', country: 'Bahrain', flag: '🇧🇭', pattern: /^(\+973\s?)?[0-9]{4}[\s\-]?[0-9]{4}$/ },
  { code: '+974', country: 'Qatar', flag: '🇶🇦', pattern: /^(\+974\s?)?[0-9]{4}[\s\-]?[0-9]{4}$/ },
  { code: '+975', country: 'Bhutan', flag: '🇧🇹', pattern: /^(\+975\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+976', country: 'Mongolia', flag: '🇲🇳', pattern: /^(\+976\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+977', country: 'Nepal', flag: '🇳🇵', pattern: /^(\+977\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+992', country: 'Tajikistan', flag: '🇹🇯', pattern: /^(\+992\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+993', country: 'Turkmenistan', flag: '🇹🇲', pattern: /^(\+993\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+994', country: 'Azerbaijan', flag: '🇦🇿', pattern: /^(\+994\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+995', country: 'Georgia', flag: '🇬🇪', pattern: /^(\+995\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+996', country: 'Kyrgyzstan', flag: '🇰🇬', pattern: /^(\+996\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  { code: '+998', country: 'Uzbekistan', flag: '🇺🇿', pattern: /^(\+998\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3,4}$/ },
  // Additional countries - Africa
  { code: '+20', country: 'Egypt', flag: '🇪🇬', pattern: /^(\+20\s?)?[0-9]{2}[\s\-]?[0-9]{4}[\s\-]?[0-9]{4}$/ },
  { code: '+27', country: 'South Africa', flag: '🇿🇦', pattern: /^(\+27\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+234', country: 'Nigeria', flag: '🇳🇬', pattern: /^(\+234\s?)?[0-9]{3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+254', country: 'Kenya', flag: '🇰🇪', pattern: /^(\+254\s?)?[0-9]{3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+233', country: 'Ghana', flag: '🇬🇭', pattern: /^(\+233\s?)?[0-9]{3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+212', country: 'Morocco', flag: '🇲🇦', pattern: /^(\+212\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+213', country: 'Algeria', flag: '🇩🇿', pattern: /^(\+213\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+216', country: 'Tunisia', flag: '🇹🇳', pattern: /^(\+216\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+218', country: 'Libya', flag: '🇱🇾', pattern: /^(\+218\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+220', country: 'Gambia', flag: '🇬🇲', pattern: /^(\+220\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+221', country: 'Senegal', flag: '🇸🇳', pattern: /^(\+221\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+222', country: 'Mauritania', flag: '🇲🇷', pattern: /^(\+222\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{4}$/ },
  { code: '+223', country: 'Mali', flag: '🇲🇱', pattern: /^(\+223\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{4}$/ },
  { code: '+224', country: 'Guinea', flag: '🇬🇳', pattern: /^(\+224\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+225', country: 'Ivory Coast', flag: '🇨🇮', pattern: /^(\+225\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{4}$/ },
  { code: '+226', country: 'Burkina Faso', flag: '🇧🇫', pattern: /^(\+226\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{4}$/ },
  { code: '+227', country: 'Niger', flag: '🇳🇪', pattern: /^(\+227\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{4}$/ },
  { code: '+228', country: 'Togo', flag: '🇹🇬', pattern: /^(\+228\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{4}$/ },
  { code: '+229', country: 'Benin', flag: '🇧🇯', pattern: /^(\+229\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{4}$/ },
  { code: '+230', country: 'Mauritius', flag: '🇲🇺', pattern: /^(\+230\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+231', country: 'Liberia', flag: '🇱🇷', pattern: /^(\+231\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+232', country: 'Sierra Leone', flag: '🇸🇱', pattern: /^(\+232\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+235', country: 'Chad', flag: '🇹🇩', pattern: /^(\+235\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{4}$/ },
  { code: '+236', country: 'Central African Republic', flag: '🇨🇫', pattern: /^(\+236\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{4}$/ },
  { code: '+237', country: 'Cameroon', flag: '🇨🇲', pattern: /^(\+237\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{4}$/ },
  { code: '+238', country: 'Cape Verde', flag: '🇨🇻', pattern: /^(\+238\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+239', country: 'São Tomé and Príncipe', flag: '🇸🇹', pattern: /^(\+239\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+240', country: 'Equatorial Guinea', flag: '🇬🇶', pattern: /^(\+240\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+241', country: 'Gabon', flag: '🇬🇦', pattern: /^(\+241\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{4}$/ },
  { code: '+242', country: 'Republic of the Congo', flag: '🇨🇬', pattern: /^(\+242\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{4}$/ },
  { code: '+243', country: 'Democratic Republic of the Congo', flag: '🇨🇩', pattern: /^(\+243\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{4}$/ },
  { code: '+244', country: 'Angola', flag: '🇦🇴', pattern: /^(\+244\s?)?[0-9]{3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+245', country: 'Guinea-Bissau', flag: '🇬🇼', pattern: /^(\+245\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+246', country: 'British Indian Ocean Territory', flag: '🇮🇴', pattern: /^(\+246\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+248', country: 'Seychelles', flag: '🇸🇨', pattern: /^(\+248\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{4}$/ },
  { code: '+249', country: 'Sudan', flag: '🇸🇩', pattern: /^(\+249\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+250', country: 'Rwanda', flag: '🇷🇼', pattern: /^(\+250\s?)?[0-9]{3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+251', country: 'Ethiopia', flag: '🇪🇹', pattern: /^(\+251\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+252', country: 'Somalia', flag: '🇸🇴', pattern: /^(\+252\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+253', country: 'Djibouti', flag: '🇩🇯', pattern: /^(\+253\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{4}$/ },
  { code: '+255', country: 'Tanzania', flag: '🇹🇿', pattern: /^(\+255\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+256', country: 'Uganda', flag: '🇺🇬', pattern: /^(\+256\s?)?[0-9]{3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}$/ },
  { code: '+257', country: 'Burundi', flag: '🇧🇮', pattern: /^(\+257\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{4}$/ },
  { code: '+258', country: 'Mozambique', flag: '🇲🇿', pattern: /^(\+258\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+260', country: 'Zambia', flag: '🇿🇲', pattern: /^(\+260\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+261', country: 'Madagascar', flag: '🇲🇬', pattern: /^(\+261\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{4}$/ },
  { code: '+262', country: 'Réunion', flag: '🇷🇪', pattern: /^(\+262\s?)?[0-9]{3}[\s\-]?[0-9]{2}[\s\-]?[0-9]{4}$/ },
  { code: '+263', country: 'Zimbabwe', flag: '🇿🇼', pattern: /^(\+263\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+264', country: 'Namibia', flag: '🇳🇦', pattern: /^(\+264\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+265', country: 'Malawi', flag: '🇲🇼', pattern: /^(\+265\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+266', country: 'Lesotho', flag: '🇱🇸', pattern: /^(\+266\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+267', country: 'Botswana', flag: '🇧🇼', pattern: /^(\+267\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+268', country: 'Swaziland', flag: '🇸🇿', pattern: /^(\+268\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+269', country: 'Comoros', flag: '🇰🇲', pattern: /^(\+269\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+290', country: 'Saint Helena', flag: '🇸🇭', pattern: /^(\+290\s?)?[0-9]{4}$/ },
  { code: '+291', country: 'Eritrea', flag: '🇪🇷', pattern: /^(\+291\s?)?[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+297', country: 'Aruba', flag: '🇦🇼', pattern: /^(\+297\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+298', country: 'Faroe Islands', flag: '🇫🇴', pattern: /^(\+298\s?)?[0-9]{3}[\s\-]?[0-9]{4}$/ },
  { code: '+299', country: 'Greenland', flag: '🇬🇱', pattern: /^(\+299\s?)?[0-9]{2}[\s\-]?[0-9]{2}[\s\-]?[0-9]{4}$/ }
];

const PhoneInput: React.FC<PhoneInputProps> = ({
  label,
  name,
  value,
  onChange,
  placeholder = "Enter phone number",
  required = false,
  disabled = false,
  error,
  helperText,
  className = "",
  countryCode = "+1",
  showCountryCode = true,
  validateOnBlur = true,
  validateOnChange = false,
  allowCountrySelection = false,
}) => {
  const [validationError, setValidationError] = useState<string>("");
  const [isFocused, setIsFocused] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState(() => 
    COUNTRY_CODES.find(country => country.code === countryCode) || COUNTRY_CODES[0]
  );
  const dropdownRef = useRef<HTMLDivElement>(null);




  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);






  // Phone number validation regex patterns
  const phonePatterns = {
    // US/Canada: +1 (XXX) XXX-XXXX or XXX-XXX-XXXX
    'US': /^(\+1\s?)?(\([0-9]{3}\)|[0-9]{3})[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/,
    // International: +XX XXXXXXXXXX
    'INTERNATIONAL': /^\+[1-9]\d{1,14}$/,
    // General: Various formats
    'GENERAL': /^[\+]?[1-9][\d]{0,15}$/
  };





  const validatePhoneNumber = useCallback((phone: string): string => {
    if (!phone.trim()) {
      return required ? "Phone number is required" : "";
    }

    // Use the selected country's pattern for validation
    if (selectedCountry && selectedCountry.pattern) {
      if (!selectedCountry.pattern.test(phone)) {
        return `Please enter a valid ${selectedCountry.country} phone number`;
      }
    } else {
      // Fallback to general validation
    const cleanPhone = phone.replace(/[^\d+]/g, '');
    
    // Check if it starts with + (international format)
    if (cleanPhone.startsWith('+')) {
      if (!phonePatterns.INTERNATIONAL.test(cleanPhone)) {
        return "Please enter a valid international phone number (e.g., +1234567890)";
      }
    } else {
      // Check US/Canada format
      if (!phonePatterns.US.test(phone)) {
        return "Please enter a valid phone number (e.g., (123) 456-7890 or 123-456-7890)";
      }
    }

    // Check minimum length
    if (cleanPhone.length < 10) {
      return "Phone number must be at least 10 digits";
    }

    // Check maximum length
    if (cleanPhone.length > 15) {
      return "Phone number cannot exceed 15 digits";
      }
    }

    return "";
  }, [required, selectedCountry]);






  const handleCountryChange = useCallback((country: typeof COUNTRY_CODES[0]) => {
    setSelectedCountry(country);
    setIsDropdownOpen(false);
    
    // Clear the current value when country changes
    onChange('');
  }, [onChange]);




  const handleChange = useCallback((newValue: string) => {
    // Format the phone number as user types
    let formattedValue = newValue;
    
    // Remove all non-digit characters except +
    const digitsOnly = newValue.replace(/[^\d+]/g, '');
    
    // If it starts with +, keep it as international format
    if (digitsOnly.startsWith('+')) {
      // Format as +X XXX XXX XXXX
      const withoutPlus = digitsOnly.slice(1);
      if (withoutPlus.length <= 3) {
        formattedValue = `+${withoutPlus}`;
      } else if (withoutPlus.length <= 6) {
        formattedValue = `+${withoutPlus.slice(0, 3)} ${withoutPlus.slice(3)}`;
      } else if (withoutPlus.length <= 10) {
        formattedValue = `+${withoutPlus.slice(0, 3)} ${withoutPlus.slice(3, 6)} ${withoutPlus.slice(6)}`;
      } else {
        formattedValue = `+${withoutPlus.slice(0, 3)} ${withoutPlus.slice(3, 6)} ${withoutPlus.slice(6, 10)}`;
      }
    } else {
      // Format based on selected country or default US format
      if (selectedCountry.code === '+1') {
        // US format: (XXX) XXX-XXXX
      if (digitsOnly.length === 0) {
        formattedValue = '';
      } else if (digitsOnly.length <= 3) {
        formattedValue = `(${digitsOnly}`;
      } else if (digitsOnly.length <= 6) {
        formattedValue = `(${digitsOnly.slice(0, 3)}) ${digitsOnly.slice(3)}`;
      } else if (digitsOnly.length <= 10) {
        formattedValue = `(${digitsOnly.slice(0, 3)}) ${digitsOnly.slice(3, 6)}-${digitsOnly.slice(6)}`;
      } else {
        // Truncate to 10 digits for US format
        const truncated = digitsOnly.slice(0, 10);
        formattedValue = `(${truncated.slice(0, 3)}) ${truncated.slice(3, 6)}-${truncated.slice(6)}`;
        }
      } else {
        // For other countries, add the country code prefix
        const maxLength = selectedCountry.code === '+86' ? 11 : 10; // China has 11 digits
        const truncated = digitsOnly.slice(0, maxLength);
        formattedValue = `${selectedCountry.code} ${truncated}`;
      }
    }

    onChange(formattedValue);

    // Validate on change if enabled
    if (validateOnChange) {
      const error = validatePhoneNumber(formattedValue);
      setValidationError(error);
    }
  }, [onChange, validatePhoneNumber, validateOnChange, selectedCountry]);




  const handleBlur = useCallback(() => {
    setIsFocused(false);
    
    if (validateOnBlur) {
      const error = validatePhoneNumber(value);
      setValidationError(error);
    }
  }, [value, validatePhoneNumber, validateOnBlur]);





  const handleFocus = useCallback(() => {
    setIsFocused(true);
    setValidationError("");
  }, []);




  const displayError = error || validationError;
  const hasError = Boolean(displayError);
  const inputId = name || 'phone-input';




  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <label 
          htmlFor={inputId} 
          className="block text-sm font-medium text-text-primary"
        >
          {label}
          {required && <span className="text-error ml-1">*</span>}
        </label>
      )}

      <div className="relative">
        {showCountryCode && (
          <div className="absolute inset-y-0 left-0 flex items-center z-10">
            {allowCountrySelection ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  disabled={disabled}
                  className="flex items-center space-x-1 px-3 py-2 text-text-secondary hover:text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-500 rounded-l-lg border-r border-border-primary bg-background-secondary"
                >
                  <span className="text-lg">{selectedCountry.flag}</span>
                  <span className="text-sm font-medium">{selectedCountry.code}</span>
                  <ChevronDown size={14} className={`transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                </button>
                
                {isDropdownOpen && (
                  <div className="absolute top-full left-0 mt-1 w-64 max-h-60 overflow-y-auto bg-background-primary border border-border-primary rounded-lg shadow-lg z-50">
                    {COUNTRY_CODES.map((country) => (
                      <button
                        key={country.code}
                        type="button"
                        onClick={() => handleCountryChange(country)}
                        className="w-full flex items-center space-x-3 px-3 py-2 text-left hover:bg-background-secondary focus:bg-background-secondary focus:outline-none"
                      >
                        <span className="text-lg">{country.flag}</span>
                        <span className="text-sm font-medium text-text-primary">{country.code}</span>
                        <span className="text-sm text-text-secondary truncate">{country.country}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="pl-4 flex items-center pointer-events-none">
                <span className="text-text-secondary text-sm font-semibold bg-background-tertiary/30 px-2 py-1 rounded-md">
                  {selectedCountry.code}
                </span>
              </div>
            )}
          </div>
        )}
        
        <input
          id={inputId}
          type="tel"
          name={name}
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          onBlur={handleBlur}
          onFocus={handleFocus}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          className={`
            w-full px-4 py-3 border-2 rounded-xl bg-background-primary text-text-primary
            placeholder-text-tertiary placeholder:font-normal
            focus:outline-none focus:ring-2 focus:ring-opacity-20 focus:border-transparent
            transition-all duration-300 ease-in-out
            disabled:opacity-60 disabled:cursor-not-allowed disabled:bg-background-tertiary
            hover:border-opacity-80 hover:shadow-sm
            text-sm font-medium
            ${showCountryCode ? (allowCountrySelection ? 'pl-28' : 'pl-20') : 'pl-4'}
            pr-12
            ${hasError 
              ? 'border-error focus:ring-error' 
              : isFocused 
                ? 'border-primary-500 focus:ring-primary-500' 
                : 'border-border-primary'
            }
          `}
          aria-invalid={hasError}
          aria-describedby={hasError ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined}
        />
        
        <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
          <Phone 
            size={18} 
            className={`${hasError ? 'text-error' : 'text-text-tertiary'} transition-colors duration-200`} 
          />
        </div>
      </div>
      
      {hasError && (
        <div className="flex items-start space-x-2 text-error bg-error/5 px-3 py-2 rounded-lg border border-error/20 mt-2">
          <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
          <span className="text-sm font-medium" id={`${inputId}-error`}>{displayError}</span>
        </div>
      )}
      
      {helperText && !hasError && (
        <div className="text-sm text-text-tertiary bg-background-tertiary/30 px-3 py-2 rounded-lg mt-2" id={`${inputId}-helper`}>
          {helperText}
        </div>
      )}
    </div>
  );
};

export default PhoneInput;
