// Notre playlist « Nana » (ordre de la playlist). Pochettes et extraits de 30 s fournis par l’API publique d’iTunes.
const A = p => 'https://is1-ssl.mzstatic.com/image/thumb/' + p + '/600x600bb.jpg'
export const NANA = [
  [1519057064, 'How They Shine', 'Ms Ray', 'Wow Is Now', 2020, 'Music116/v4/a6/7e/38/a67e385a-6b85-f67c-109c-20174e862a78/5059435838431_cover.jpg'],
  [954283886, 'Nights Over Egypt', 'The Jones Girls', 'Get as Much Love as You Can', 1981, 'Music114/v4/48/da/06/48da0612-da82-6de3-0580-0dd8069242de/886444835848.jpg'],
  [1440897015, 'Strawberry Letter 23', 'The Brothers Johnson', 'The Very Best of The Brothers Johnson', 1977, 'Music124/v4/20/3d/b4/203db425-5910-a34e-b72e-11a276be063a/06UMGIM10314.rgb.jpg'],
  [1701654453, 'Distant Lover', 'Marvin Gaye', 'Let’s Get It On', 1973, 'Music116/v4/e5/65/db/e565db27-c3fd-e972-4010-1bfa2d918f10/23UMGIM49775.rgb.jpg'],
  [1442835753, 'Just to Keep You Satisfied', 'Marvin Gaye', 'Let’s Get It On', 1973, 'Music116/v4/dc/fa/3a/dcfa3a34-a2eb-8144-7fda-b978b7afbe19/06UMGIM11335.rgb.jpg'],
  [1440810227, 'In a Sentimental Mood', 'Duke Ellington & John Coltrane', 'Duke Ellington & John Coltrane', 1963, 'Music124/v4/80/ec/70/80ec708b-13ab-a9d7-71cc-31f9c40abf47/12UMGIM11023.rgb.jpg'],
  [193001286, 'Baltimore', 'Nina Simone', 'Baltimore', 1978, 'Music125/v4/af/8f/ac/af8fac94-8dfd-60b2-d543-127ec3f19b64/dj.ijrriipk.jpg'],
  [1805175468, 'Sweetie', 'Kokoroko', 'Tuff Times Never Last', 2025, 'Music221/v4/eb/e0/64/ebe064c9-513b-b546-9e91-f34d17f88b3c/5034644578637.jpg'],
  [1797535565, 'Prophet', 'Venna', 'Prophet', 2025, 'Music211/v4/46/ae/9a/46ae9a5f-f444-cdff-fa9e-b7eb43545b35/5034644491462.jpg'],
  [1812681844, 'São Paulo’ Interlude', 'Venna', 'MALIK', 2025, 'Music211/v4/72/25/af/7225af08-8a97-42c4-5384-71cbcf35a258/5034644659947.jpg'],
  [1545464269, 'Alone Together', 'Chet Baker', 'Sings Again', 1983, 'Music114/v4/d8/dd/85/d8dd85e2-8382-86cc-b9de-1c510a3b0df8/195497440511.jpg'],
  [271800561, 'Paradise Architects', 'Theo Parrish', 'First Floor', 1998, 'Music/34/08/8f/mzi.dtxcmahx.tif'],
  [995809798, '(Sittin’ On) The Dock of the Bay', 'Otis Redding', 'The Dock of the Bay', 1968, 'Music124/v4/83/e1/02/83e102bb-b5b8-78ea-10ce-8f210211a9a8/603497889945.jpg'],
  [1632926935, 'Gennarino ’O Sioux', 'Tonica & Dominante', 'Tonica & Dominante', 1979, 'Music122/v4/76/64/a6/7664a69e-a056-9853-d248-83647e1cd798/8720623454128.png'],
  [1352659159, 'I Can’t Kick This Feelin’ When It Hits', 'Moodymann', 'I Can’t Kick This Feelin’ When It Hits', 1996, 'Music118/v4/71/bf/96/71bf9666-0938-d91b-eefa-f8e72c265b6d/5055373538235.png'],
  [1270486059, 'Isfahan', 'Duke Ellington and His Famous Orchestra', 'Far East Suite', 1967, 'Music128/v4/fc/99/80/fc9980b8-f5ab-715d-8288-a9496b6ff126/886446321660.jpg'],
  [604770770, 'Is It a Crime', 'Sade', 'The Best of Sade', 1985, 'Music115/v4/5f/ad/2a/5fad2aca-d998-701d-7b27-c074339d5fd0/886972262628.jpg'],
  [158796603, 'Kiss of Life', 'Sade', 'Love Deluxe', 1992, 'Music125/v4/18/c8/d7/18c8d7bc-8491-09e6-df0d-6e0a83ead680/mzi.wsikzifg.jpg'],
  [198226436, 'Georgy Porgy', 'Toto', 'Toto', 1978, 'Music125/v4/a1/a9/ea/a1a9eaef-2d81-c2c6-9a03-82c3cbc9e598/074643531726.jpg'],
  [1469575848, 'Is This Love', 'Bob Marley & The Wailers', 'Legend', 1978, 'Music221/v4/3c/c2/0d/3cc20dcc-8f4e-f060-36dd-7de52a7ec8fe/12UMGIM14712.rgb.jpg'],
  [1495916757, 'Bad Influence', 'Omah Lay', 'Bad Influence', 2020, 'Music124/v4/85/bc/ac/85bcac08-a1ce-d123-a4b0-41e898785e00/artwork.jpg'],
  [190652482, 'Never Too Much', 'Luther Vandross', 'Never Too Much', 1981, 'Music115/v4/81/41/87/81418780-b371-faa6-a3b5-5073be62a6ae/mzi.mskephqn.jpg'],
  [1452183415, 'Concerto pour piano n° 1 (Chopin)', 'Krystian Zimerman', 'Chopin : Piano Concertos 1 & 2', 1999, 'Music114/v4/a5/0b/81/a50b818a-1387-fb9d-79bb-b282a529c743/00028945968421.rgb.jpg'],
  [1443879141, 'Stolen Moments', 'Ahmad Jamal Trio', 'The Awakening', 1970, 'Music116/v4/37/43/4a/37434a57-0146-7340-472e-ea57c841d8c6/06UMGIM01896.rgb.jpg'],
  [1440756701, 'Turiya and Ramakrishna', 'Alice Coltrane', 'Ptah, the El Daoud', 1970, 'Music116/v4/71/c5/2a/71c52a48-cd92-fb2b-f74e-c1edf51a25f1/06UMGIM04794.rgb.jpg']
].map(([id, title, artist, album, year, art]) => ({ id, title, artist, album, year, art: A(art) }))

// extrait de 30 s (récupéré à la demande, l’adresse peut changer)
const cache = {}
export async function preview(id) {
  if (cache[id]) return cache[id]
  try { const j = await (await fetch('https://itunes.apple.com/lookup?id=' + id)).json(); return cache[id] = (j.results[0] || {}).previewUrl || '' } catch (e) { return '' }
}

// durée réelle de chaque morceau (ms), en une seule requête
export async function durations(ids) {
  const out = {}
  for (let i = 0; i < ids.length; i += 150) {
    try { const j = await (await fetch('https://itunes.apple.com/lookup?id=' + ids.slice(i, i + 150).join(','))).json(); (j.results || []).forEach(r => { if (r.trackId) { out[r.trackId] = r.trackTimeMillis; if (r.previewUrl) cache[r.trackId] = r.previewUrl } }) } catch (e) { }
  }
  return out
}
