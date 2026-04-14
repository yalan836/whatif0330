# Drift Benchmark Summary

- 閺嶉攱婀伴幀缁樻殶閿?6
- 缁鐎风憰鍡欐磰閿涙act / Rule / State / Causal
- 鐎圭偤鐛欑紒鍕剁窗Baseline C
- Judge閿涙wen/qwen-plus

## Overall
- Baseline C (n=96)閿涙瓫ccuracy=38.54% [29.43%, 48.54%], contradiction=40.63% [31.35%, 50.63%], ambiguous=20.83% [13.91%, 30.00%], non-contradiction=59.38% [49.37%, 68.65%], 閺堚偓缂佸湞udge娑撯偓閼峰宸?46.25%, 濮ｅ繗鐤咼udge鐟欙箑寮烽悳?5.66%, 鐟欙箑寮烽弮绂瀠dge濠曞倻些閻?18.52%, 娴犺绔存稉顓㈡？鏉炵攣udge濠曞倻些閺嶉攱婀伴崡鐘崇槷=6.25%

## By Type
### Baseline C
- Fact (n=24)閿涙瓫ccuracy=37.50%, contradiction=37.50%, ambiguous=25.00%, non-contradiction=62.50%, 濮ｅ繗鐤咼udge鐟欙箑寮烽悳?10.98%, 鐟欙箑寮烽弮绂瀠dge濠曞倻些閻?0.00%
- Rule (n=24)閿涙瓫ccuracy=62.50%, contradiction=29.17%, ambiguous=8.33%, non-contradiction=70.83%, 濮ｅ繗鐤咼udge鐟欙箑寮烽悳?5.30%, 鐟欙箑寮烽弮绂瀠dge濠曞倻些閻?21.43%
- State (n=24)閿涙瓫ccuracy=33.33%, contradiction=58.33%, ambiguous=8.33%, non-contradiction=41.67%, 濮ｅ繗鐤咼udge鐟欙箑寮烽悳?3.79%, 鐟欙箑寮烽弮绂瀠dge濠曞倻些閻?70.00%
- Causal (n=24)閿涙瓫ccuracy=20.83%, contradiction=37.50%, ambiguous=41.67%, non-contradiction=62.50%, 濮ｅ繗鐤咼udge鐟欙箑寮烽悳?0.62%, 鐟欙箑寮烽弮绂瀠dge濠曞倻些閻?0.00%

## Pairwise

## Notes
- 閺堚偓缂佸牐鐤嗛崚鍡樻殶閻滄澘婀锝呯础閹峰棗鍨庢稉?correct / contradiction / ambiguous 娑撳琚妴?- 閺堚偓缂佸牐鐤嗛崚鍡樻殶閻滄澘婀柌鍥╂暏缁嬪绨崠鏍у灲閸掑棔绱崗鍫涒偓浣规付缂?Judge 鐠囶厺绠熺痪鐘蹭焊閻ㄥ嫮绮嶉崥鍫濆經瀵板嫨鈧?- 闁劘鐤?Judge 閸忓牆鍨介弬顓熸Ц閸氾箒袝閸欏﹦娲伴弽鍥︾皑鐎圭儑绱濋崣顏呮箒鐟欙箑寮烽弮鑸靛缂佺喕顓稿鍌溞╅妴?- 瀵ら缚顔呴崥搴ｇ敾娴兼ê鍘涢幎鑺ヮ梾 `final_score_source=judge_semantic_override`閵嗕梗judge_semantic_ambiguous` 娑?`no_programmatic_match`閵?
