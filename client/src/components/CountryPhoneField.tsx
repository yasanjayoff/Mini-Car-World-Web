import { getCountries, getCountryCallingCode } from 'libphonenumber-js';
import type { CountryCode } from 'libphonenumber-js';
import { useMemo, useState } from 'react';
import type { FocusEventHandler } from 'react';
import { Input, Select } from './FormControls';

const countryNames = new Intl.DisplayNames(['en'], { type: 'region' });

const COUNTRY_OPTIONS = getCountries()
  .map((code) => ({
    code,
    name: countryNames.of(code) ?? code,
    callingCode: getCountryCallingCode(code),
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

function countryFlag(code: CountryCode): string {
  return String.fromCodePoint(
    ...code.split('').map((character) => 127397 + character.charCodeAt(0)),
  );
}

interface CountryPhoneFieldProps {
  country: string;
  phone: string;
  countryError?: string;
  phoneError?: string;
  phoneTouched?: boolean;
  onCountryChange: (country: string) => void;
  onPhoneChange: (phone: string) => void;
  onPhoneBlur: FocusEventHandler<HTMLInputElement>;
  phoneInputRef: (element: HTMLInputElement | null) => void;
}

export function CountryPhoneField({
  country,
  phone,
  countryError,
  phoneError,
  phoneTouched = false,
  onCountryChange,
  onPhoneChange,
  onPhoneBlur,
  phoneInputRef,
}: CountryPhoneFieldProps) {
  const [search, setSearch] = useState('');
  const matchingCountries = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return COUNTRY_OPTIONS.filter(
      (option) =>
        !query ||
        option.name.toLocaleLowerCase().includes(query) ||
        option.code.toLocaleLowerCase().includes(query) ||
        option.callingCode.includes(query.replace(/^\+/, '')),
    );
  }, [search]);
  const selectedCountry = COUNTRY_OPTIONS.find((option) => option.code === country);

  return (
    <div className="space-y-3">
      <Input
        label="Find country"
        type="search"
        autoComplete="off"
        placeholder="Search country or dialing code"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      <Select
        label="Country / Region"
        required
        value={country}
        onChange={(event) => onCountryChange(event.target.value)}
        options={matchingCountries.map((option) => ({
          value: option.code,
          label: `${countryFlag(option.code)} ${option.name} (+${option.callingCode})`,
        }))}
        error={countryError}
      />
      <Input
        ref={phoneInputRef}
        label="Phone Number"
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        required
        placeholder="771234567"
        value={phone}
        onBlur={onPhoneBlur}
        onChange={(event) => onPhoneChange(event.target.value.replace(/\D/g, ''))}
        prefix={selectedCountry ? `+${selectedCountry.callingCode}` : undefined}
        error={phoneError}
        success={phoneTouched && !phoneError && phone.length > 0}
        hint={
          selectedCountry
            ? `${countryFlag(selectedCountry.code)} Numbers only · +${selectedCountry.callingCode} will be added`
            : 'Enter a number using digits only'
        }
      />
    </div>
  );
}
