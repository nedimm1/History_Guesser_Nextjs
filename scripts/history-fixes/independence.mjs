// Independence days the dating by month (scripts/month-dates.mjs) gets wrong. An event there moves
// every state that changes hands with the same empire that year, so colonies freed in different months
// of one year all got the first one's (Kenya Algeria's July 1962, Zambia Malawi's July 1964). Format of
// scripts/history-fixes.mjs, applied after everything else, so these dates are exact.
//
// A state shown too early goes back to its ruler, under the name the map had there just before; one
// shown too late is restored from a later year, which also cuts it out of its old ruler's shape where
// the source goes on drawing that.

const FRANCE = { rename: 'French Fifth Republic', member: '', wikidata: 'Q200686' }
const BRITISH = (name, wikidata = null) => ({ rename: name, member: '(British Empire)', wikidata })
const PORTUGAL = { rename: 'Estado Novo', member: '', wikidata: 'Q824489' }

export default [
  // --- Shown too early ---
  ['Togo', '1960-01', '1960-03', FRANCE], // 27 April 1960
  ['Madagascar', '1960-01', '1960-05', FRANCE], // 26 June 1960
  ['Mali Federation', '1960-01', '1960-05', FRANCE], // 20 June 1960
  ['Republic of Dahomey', '1960-06', '1960-07', FRANCE], // 1 August 1960
  ['Republic of the Niger', '1960-06', '1960-07', FRANCE], // 3 August 1960
  ['Republic of Upper Volta', '1960-06', '1960-07', FRANCE], // 5 August 1960
  ["Republic of Côte d'Ivoire", '1960-06', '1960-07', FRANCE], // 7 August 1960
  ['Republic of Chad', '1960-06', '1960-07', FRANCE], // 11 August 1960
  ['Central African Republic', '1960-06', '1960-07', FRANCE], // 13 August 1960
  ['Republic of the Congo', '1960-06', '1960-07', FRANCE], // 15 August 1960
  ['Gabon', '1960-06', '1960-07', FRANCE], // 17 August 1960
  ['Mauritania', '1960-06', '1960-10', FRANCE], // 28 November 1960
  // The Mali Federation held Senegal until 20 August 1960.
  ['Republic of Senegal', '1960-06', '1960-07', { rename: 'Mali Federation' }],
  ['Mali', '1960-06', '1960-07', { rename: 'Mali Federation' }],
  ['Federal Republic of Nigeria', '1960-08', '1960-09', BRITISH('Colony and Protectorate of Nigeria', 'Q503623')], // 1 October 1960
  ['Sierra Leone', '1960-08', '1961-03', BRITISH('British Africa', 'Q179848')], // 27 April 1961
  ['State of Kuwait', '1960-08', '1961-05', BRITISH('United Kingdom', 'Q23666')], // 19 June 1961
  ['Tanganyika', '1960-08', '1961-11', BRITISH('British East Africa', 'Q876185')], // 9 December 1961
  ['Republic of Uganda', '1962-07', '1962-09', BRITISH('British East Africa', 'Q876185')], // 9 October 1962
  ['Republic of Kenya', '1962-07', '1963-11', BRITISH('British East Africa', 'Q876185')], // 12 December 1963
  ['Zambia', '1964-07', '1964-09', BRITISH('Northern Rhodesia')], // 24 October 1964; the Federation had ended in 1963
  ['Republic of Botswana', '1965-11', '1966-08', BRITISH('Bechuanaland Protectorate')], // 30 September 1966
  ['Republic of Guinea-Bissau', '1973-01', '1974-08', PORTUGAL], // recognised 10 September 1974
  ["People's Republic of Angola", '1975-06', '1975-10', PORTUGAL], // 11 November 1975

  // --- Shown too late ---
  ['Republic of Chile', '1818-02', '1819-11', { restore: 1820 }], // 12 February 1818
  ['Guinea', '1958-10', '1959-12', { restore: 1960 }], // 2 October 1958
  ['Jamaica', '1962-08', '1963-08', { restore: 1964 }], // 6 August 1962
  ['Republic of Trinidad and Tobago', '1962-08', '1963-08', { restore: 1964 }], // 31 August 1962
  ['Republic of The Gambia', '1965-02', '1966-09', { restore: 1967 }], // 18 February 1965
  ["People's Democratic Republic of Yemen", '1967-11', '1968-12', { restore: 1970 }], // 30 November 1967
  ['Republic of Fiji', '1970-10', '1972-12', { restore: 1974 }], // 10 October 1970
  ['State of Bahrain', '1971-08', '1972-12', { restore: 1974 }], // 15 August 1971
  ['New Hebrides', '1980-07', '1982-09', { rename: 'Vanuatu', member: '', wikidata: 'Q686' }], // 30 July 1980
  ['Belize', '1981-09', '1982-12', { restore: 1984 }], // 21 September 1981
]
