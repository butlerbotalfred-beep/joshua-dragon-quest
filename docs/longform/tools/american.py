#!/usr/bin/env python3
"""Turns British spelling into American in the plan's own files. Works only inside docs/longform; safe to run again."""
import os, re, glob
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
PAIRS = {
 'colour':'color','colours':'colors','coloured':'colored','colouring':'coloring','colourful':'colorful','favourite':'favorite','favourites':'favorites',
 'neighbour':'neighbor','neighbours':'neighbors','neighbourly':'neighborly','honour':'honor','honours':'honors','honourable':'honorable','vigour':'vigor','vigourBack':'vigorBack','armour':'armor','armoured':'armored',
 'humour':'humor','behaviour':'behavior','behaviours':'behaviors','harbour':'harbor','labour':'labor','rumour':'rumor','savour':'savor','flavour':'flavor',
 'grey':'gray','greybox':'graybox','greyboxes':'grayboxes','greyboxed':'grayboxed','metre':'meter','metres':'meters','kilometre':'kilometer','centimetre':'centimeter','centimetres':'centimeters','millimetre':'millimeter','litre':'liter','centre':'center','centred':'centered','centres':'centers','theatre':'theater',
 'practise':'practice','practised':'practiced','practises':'practices','practising':'practicing','recognise':'recognize','recognises':'recognizes','recognised':'recognized','organise':'organize','organised':'organized','organises':'organizes','realise':'realize','realised':'realized','apologise':'apologize','apologises':'apologizes','apologising':'apologizing','memorise':'memorize',
 'optimise':'optimize','optimised':'optimized','optimisation':'optimization','prioritise':'prioritize','minimise':'minimize','maximise':'maximize','stabilise':'stabilize','stylised':'stylized','normalise':'normalize','normalised':'normalized','synchronise':'synchronize','visualise':'visualize','summarise':'summarize','customise':'customize','initialise':'initialize','serialise':'serialize','analyse':'analyze','emphasise':'emphasize','localise':'localize','localisation':'localization','localised':'localized',
 'mould':'mold','plough':'plow','draught':'draft','draughts':'drafts','cosy':'cozy','sceptical':'skeptical','travelling':'traveling','traveller':'traveler','travelled':'traveled','labelled':'labeled','labelling':'labeling','mislabelled':'mislabeled','modelled':'modeled','modelling':'modeling','signalled':'signaled','levelled':'leveled','cancelled':'canceled','fuelled':'fueled','jewellery':'jewelry','woollen':'woolen','defence':'defense','offence':'offense','licence':'license','pretence':'pretense','catalogue':'catalog','dialogue':'dialogue','tyre':'tire','kerb':'curb','aeroplane':'airplane','aluminium':'aluminum','storey':'story','storeys':'stories','judgement':'judgment','whilst':'while','amongst':'among','towards':'toward','afterwards':'afterward','backwards':'backward','forwards':'forward','upwards':'upward','downwards':'downward','learnt':'learned','burnt':'burned','spelt':'spelled','dreamt':'dreamed','leapt':'leaped','ageing':'aging','programme':'program','grille':'grille','instalment':'installment','fulfil':'fulfill','fulfils':'fulfills','skilful':'skillful','wilful':'willful','enrol':'enroll','mum':'mom','mummy':'mommy','pyjamas':'pajamas','moustache':'mustache','sulphur':'sulfur','tumour':'tumor','checkers':'checkers','cheque':'check','axe':'axe',
}
def cap(w, r):
    if w.isupper() and len(w) > 1: return r.upper()
    return r[0].upper() + r[1:] if w[0].isupper() else r
rx = re.compile(r'(?<![A-Za-z])(' + '|'.join(sorted(PAIRS, key=len, reverse=True)) + r')(?![A-Za-z])', re.I)
n = 0
for p in glob.glob('**/*.md', recursive=True) + glob.glob('data/*.json'):
    s = open(p).read()
    def sub(m):
        global n
        w = m.group(1); r = PAIRS.get(w) or PAIRS.get(w.lower())
        if not r or r == w.lower(): return w
        n += 1; return r if w in PAIRS else cap(w, r)
    t = rx.sub(sub, s)
    if t != s: open(p, 'w').write(t); print(p)
print(n, 'words changed')
