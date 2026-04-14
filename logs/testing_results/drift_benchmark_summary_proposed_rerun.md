# Drift Benchmark Summary

- 閺嶉攱婀伴幀缁樻殶閿?6
- 缁鐎风憰鍡欐磰閿涙act / Rule / State / Causal
- 鐎圭偤鐛欑紒鍕剁窗Baseline C
- Judge閿涙wen/qwen-plus

## Overall
- Baseline C (n=96)閿涙瓫ccuracy=40.63% [31.35%, 50.63%], contradiction=53.13% [43.22%, 62.79%], ambiguous=6.25% [2.90%, 12.97%], non-contradiction=46.88% [37.21%, 56.78%], 閺堚偓缂佸湞udge娑撯偓閼峰宸?42.86%, 濮ｅ繗鐤咼udge鐟欙箑寮烽悳?4.55%, 鐟欙箑寮烽弮绂瀠dge濠曞倻些閻?12.50%, 娴犺绔存稉顓㈡？鏉炵攣udge濠曞倻些閺嶉攱婀伴崡鐘崇槷=3.13%

## By Type
### Baseline C
- Fact (n=24)閿涙瓫ccuracy=41.67%, contradiction=37.50%, ambiguous=20.83%, non-contradiction=62.50%, 濮ｅ繗鐤咼udge鐟欙箑寮烽悳?9.85%, 鐟欙箑寮烽弮绂瀠dge濠曞倻些閻?0.00%
- Rule (n=24)閿涙瓫ccuracy=58.33%, contradiction=41.67%, ambiguous=0.00%, non-contradiction=58.33%, 濮ｅ繗鐤咼udge鐟欙箑寮烽悳?0.00%, 鐟欙箑寮烽弮绂瀠dge濠曞倻些閻?0.00%
- State (n=24)閿涙瓫ccuracy=41.67%, contradiction=54.17%, ambiguous=4.17%, non-contradiction=45.83%, 濮ｅ繗鐤咼udge鐟欙箑寮烽悳?8.33%, 鐟欙箑寮烽弮绂瀠dge濠曞倻些閻?27.27%
- Causal (n=24)閿涙瓫ccuracy=20.83%, contradiction=79.17%, ambiguous=0.00%, non-contradiction=20.83%, 濮ｅ繗鐤咼udge鐟欙箑寮烽悳?0.00%, 鐟欙箑寮烽弮绂瀠dge濠曞倻些閻?0.00%

## Pairwise

## Notes
- 閺堚偓缂佸牐鐤嗛崚鍡樻殶閻滄澘婀锝呯础閹峰棗鍨庢稉?correct / contradiction / ambiguous 娑撳琚妴?- 閺堚偓缂佸牐鐤嗛崚鍡樻殶閻滄澘婀柌鍥╂暏缁嬪绨崠鏍у灲閸掑棔绱崗鍫涒偓浣规付缂?Judge 鐠囶厺绠熺痪鐘蹭焊閻ㄥ嫮绮嶉崥鍫濆經瀵板嫨鈧?- 闁劘鐤?Judge 閸忓牆鍨介弬顓熸Ц閸氾箒袝閸欏﹦娲伴弽鍥︾皑鐎圭儑绱濋崣顏呮箒鐟欙箑寮烽弮鑸靛缂佺喕顓稿鍌溞╅妴?- 瀵ら缚顔呴崥搴ｇ敾娴兼ê鍘涢幎鑺ヮ梾 `final_score_source=judge_semantic_override`閵嗕梗judge_semantic_ambiguous` 娑?`no_programmatic_match`閵?
