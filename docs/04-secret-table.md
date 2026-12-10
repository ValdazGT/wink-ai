# 04 — Secret table

`libnativeff.so` contains a table of **108** `clientId → secret` pairs. The signer
looks up the signing clientId in this table and appends the secret to the signed
payload (see [03 — Request signing](03-request-signing.md)).

## Where it lives

* Built at load time by `FUN_00109fd0` @ file offset **`0x9fd0`** into `.bss` at
  **`0x2bf10`**, 108 records of 48 bytes (`+0x00` = key hash, `+0x18` = value).
* The values are plain string literals in `.rodata`; the builder simply assigns
  them (`FUN_0010cb18(&slot, "…")`).
* A table miss returns the empty string (`FUN_0010cb18(&out, "")`), which makes
  the server reject the request with `sig校验失败`.

## How the table below was extracted

The builder is a long straight-line function. Ghidra headless was used to print it,
then the literal assignments were scraped:

```
GHIDRA_INSTALL_DIR=/path/to/ghidra JAVA_HOME=/path/to/jdk-25 \
  support/analyzeHeadless proj wink -process libnativeff.so -noanalysis \
  -scriptPath . -postScript DumpDecomp.java out.txt 0x109fd0

# then: every pair of consecutive
#   FUN_0010cb18(&DAT_…, "…")
# calls is (clientId, secret).
```

The extracted copy is `re/table.tsv` and `src/secrets.js`. Spot checks against the
live server: a 19-digit id with its table secret signs successfully; the same id with
another secret, or with no secret, gets `sig校验失败`.

## The 108 pairs

| clientId | secret |
|---|---|
| `10000` | `secret.reseved.com` |
| `10001` | `bdaefd747c7d594f` |
| `10003` | `H23$22#Yu_eyr*67` |
| `10004` | `secret.mei.com` |
| `6125604589678058497` | `secret.magic.com` |
| `6130246733491559425` | `Xqi8Tw5VOGCvEECS` |
| `6158562386530950145` | `EDGO+8Tw4uQh2vEE` |
| `6183167018259251201` | `Jqq4bGasEECSlUA4` |
| `6184556591283503105` | `xBKpNc9UnAsOczDY` |
| `6184556612435378177` | `F9+mH@VB31Gt4KNw` |
| `6184556633574670337` | `qsF=+BcElEWFulmW` |
| `6184556654793654273` | `iyC8GObqVIT3U!X_` |
| `6184556675920363521` | `Zcms3y@h5cKIh7rI` |
| `6184556697063849985` | `n9X!il7ZnuyPJGWW` |
| `6184556718198947841` | `aiU2Y783f2mcUL2g` |
| `6184556739355017217` | `qA#QH=M+Ns&q+Z&J` |
| `6184556760494309377` | `aTq3qEh_1ILmsPIt` |
| `6184556781637795841` | `@RZ&rrU#lKtj2_8@` |
| `6184556802768699393` | `gWq4aEd6ZwxYTVI6` |
| `6184556823912185857` | `FgLnOH@EClp+8VMs` |
| `6184556845089226753` | `MadaAgZqdadQTcTc` |
| `6184556866228518913` | `5T6d3kMc5mE_6meD` |
| `6184556887363616769` | `YT1tEj8dtKRnps8y` |
| `6184556908494520321` | `UjsoUEfk4rf1ZYhN` |
| `6184556929629618177` | `Qq9C3#XCmFRkdce7` |
| `6184556950773104641` | `ULt!#SHTeMpmdAWT` |
| `6184556971929174017` | `xL!+h!+fDCzGTzwN` |
| `6184556993089437697` | `&4T&5&GGY3ND566W` |
| `6184557014207758337` | `Rw&AQKSzKXZsA!if` |
| `6184557035351244801` | `dj7A9=#fy#nZvD7l` |
| `6184557056498925569` | `xX2mBC_L+N#EJyK2` |
| `6184557077625634817` | `wJF1+FBxw+z!LWj1` |
| `6184557098769121281` | `XF1wM7LP#7@xnPO!` |
| `6184557119887441921` | `&=HUzK1ZYmfMX+Sf` |
| `6184557141022539777` | `HYfzrZp5@n4j&_Ka` |
| `6184557162157637633` | `spORPlxHk_Uq1ml=` |
| `6184557183317901313` | `nxr84F4M_!!rmEge` |
| `6184557204469776385` | `A+N#F74LdSCE4qNv` |
| `6362942797242326017` | `_YMVcx*bCkMzT*UN` |
| `6362951624180259841` | `QubYkUj-sYVTaFK(` |
| `6363281321426574337` | `xjd5(FhA9zCOkMji` |
| `6363614830784044033` | `gHVo5(s=gzm9Ckrp` |
| `6363615398847994881` | `y-WFmpIy*8yo14-9` |
| `6363624496687635457` | `mRlTlZw4OFrPIp#z` |
| `6363624750375918593` | `8iycmSdM-hGrDK$c` |
| `6363625855969287169` | `27Zi!TAUxdN=Dal3` |
| `6363625950546648065` | `f10M$(XQY5n^^yiU` |
| `6363626110869724161` | `(Fz8zNb-k1m#H^Or` |
| `6363626304780786689` | `l^sELXJSXe3VdJIE` |
| `6363631750203726849` | `i4d)RkK335zt^6w!` |
| `6363632769050500097` | `=H+3y4w^siN4$UPL` |
| `6363632947174202369` | `P#etg1SVuI_!oWNO` |
| `6363633070973279233` | `sT^Ateid--)1n53t` |
| `6363633170768354305` | `z=*KG^ViwzM6d0r*` |
| `6363634439364959233` | `Pu)EyL22$xXQb5D6` |
| `6363635082787970049` | `jT0hi#(sQH6yZHrn` |
| `6363636477234666497` | `0HDQ1Lnlu#jKa+5w` |
| `6363636754583018497` | `I^!Y4ga961NzboJM` |
| `6363636788221336577` | `I$VHgr0Yxt8abws)` |
| `6363673573810920449` | `-qiizJP#^NBO99Sv` |
| `6363696361393249281` | `RdqzcK2+*+Aeia7i` |
| `6363696446105607169` | `W+!kaDEq8BN*plzq` |
| `6363696768664361985` | `BPwEFXkS0lVl=E1B` |
| `6363697181421624321` | `oCwjlsf7SXvgkPqq` |
| `6363697215700992117` | `+9OV4yj0)fM04L1y` |
| `6363697308597115905` | `(5SwZh-#RpzV_*fS` |
| `6363698063436939264` | `Bemt*7$GkWES$NFi` |
| `6363719663616000115` | `1hs13LrMHt8tObAi` |
| `6363893334460596224` | `--#6ZktLw!4t7ma9` |
| `6363893334678700032` | `EIC#s+14X0_wcp7p` |
| `6363893334716448768` | `(UNm6*M9heI*E-qW` |
| `6363893335161044992` | `Emgp*Euwy+$f8#bT` |
| `6363893335257513984` | `OpCbWDVVvzoui95M` |
| `6363893335676944384` | `bAElpVDmhGsO$b*K` |
| `6363893335987322880` | `a9Q)u!CLjy*t=#IR` |
| `6363893336071208960` | `5JVL7IgIexNZeTr^` |
| `6363893336113152000` | `sRZatP-)bTTl^)8g` |
| `6363893336192843776` | `j_Uyk^fCi2M=l(rH` |
| `6363893336230592512` | `#zpAPqLePV_x3NX2` |
| `6363893336389976064` | `+l*Y9BPNhLlw4V!A` |
| `6363893336431919104` | `1^#QEAkAD1$Hup$i` |
| `6363893339527315456` | `Bhi-DF^^e*ucgA5E` |
| `6363893339699281920` | `2-n(rXHJJ55LUFr+` |
| `6363893339737030656` | `Os-W=1XWzAl!^6yG` |
| `6363893339787362304` | `_tW^*!5AabfCiN96` |
| `6363893340039020544` | `NpdDiRa6yTA!MN#6` |
| `6363893340080963584` | `l_WEQsLT##132Qj-` |
| `6363893340357787648` | `BLEa9K$jg_E#GogQ` |
| `6363893311003183725` | `)MV2EH6oX)8d,M)[` |
| `6363893315176894981` | `Ky{lnS1eqxwYL_}m` |
| `6363893318123140331` | `2SNu[)R&),@u5:pG` |
| `6363893318263265086` | `ET[bm[o_ZhT(yk*4` |
| `6363893326072836916` | `ohOoSF[x(ARx(8J_` |
| `6363893327593270558` | `1C7R5Ek?v#BDPvQg` |
| `6363893331975814614` | `,_1tTOa.&sw&wz*c` |
| `6363893338113685680` | `RxeSGNtasp{.CU7U` |
| `6363893339437622653` | `@O@BkQpVrkyu53{5` |
| `6363893340177118074` | `YHWiJjl}RY!q7!Bs` |
| `6363893346422089118` | `&O)WSjs,OS]71Ze*` |
| `6363893352369626776` | `P,,eG}Q5z*1CW.;q` |
| `6363893352738529983` | `1_f9k#/_6byS7n(1` |
| `6363893360026489497` | `B:q/U}SKQuZ[O)EW` |
| `6363893364200306032` | `t:)F}zmNFZf(ZiOM` |
| `6363893367191401406` | `0[nEa@?Bbz#YKy\'V` |
| `6363893383200833622` | `!w:;l?_!mJ[k(qz4` |
| `6363893384842099741` | `.asRKZ&O.:FQn8TW` |
| `6363893396408922164` | `L(T-MltnsRDn0L5B` |
| `6363893398743280789` | `*4:_j.SIfdSO74@:` |

## Notes

* Several ids are decimal-encoded keys rather than plausible app ids (for example
  `10000` → `secret.reseved.com`, `10004` → `secret.mei.com`).
* The `6363893335…` / `6363893334…` families are the ones used by the Wink
  interceptors; `6184556…` are shared with the Puff upload and CDN services.
