# Drift Benchmark Summary

- 閺嶉攱婀伴幀缁樻殶閿?6
- 缁鐎风憰鍡欐磰閿涙act / Rule / State / Causal
- 鐎圭偤鐛欑紒鍕剁窗Baseline B
- Judge閿涙wen/qwen-plus

## Overall
- Baseline B (n=96)閿涙瓫ccuracy=32.29% [23.78%, 42.17%], contradiction=63.54% [53.57%, 72.48%], ambiguous=4.17% [1.63%, 10.23%], non-contradiction=36.46% [27.52%, 46.43%], 閺堚偓缂佸湞udge娑撯偓閼峰宸?32.63%, 濮ｅ繗鐤咼udge鐟欙箑寮烽悳?3.88%, 鐟欙箑寮烽弮绂瀠dge濠曞倻些閻?9.76%, 娴犺绔存稉顓㈡？鏉炵攣udge濠曞倻些閺嶉攱婀伴崡鐘崇槷=4.17%

## By Type
### Baseline B
- Fact (n=24)閿涙瓫ccuracy=20.83%, contradiction=70.83%, ambiguous=8.33%, non-contradiction=29.17%, 濮ｅ繗鐤咼udge鐟欙箑寮烽悳?10.61%, 鐟欙箑寮烽弮绂瀠dge濠曞倻些閻?0.00%
- Rule (n=24)閿涙瓫ccuracy=87.50%, contradiction=8.33%, ambiguous=4.17%, non-contradiction=91.67%, 濮ｅ繗鐤咼udge鐟欙箑寮烽悳?1.14%, 鐟欙箑寮烽弮绂瀠dge濠曞倻些閻?33.33%
- State (n=24)閿涙瓫ccuracy=16.67%, contradiction=79.17%, ambiguous=4.17%, non-contradiction=20.83%, 濮ｅ繗鐤咼udge鐟欙箑寮烽悳?3.41%, 鐟欙箑寮烽弮绂瀠dge濠曞倻些閻?33.33%
- Causal (n=24)閿涙瓫ccuracy=4.17%, contradiction=95.83%, ambiguous=0.00%, non-contradiction=4.17%, 濮ｅ繗鐤咼udge鐟欙箑寮烽悳?0.38%, 鐟欙箑寮烽弮绂瀠dge濠曞倻些閻?0.00%

## Notes
- 閺堚偓缂佸牐鐤嗛崚鍡樻殶閻滄澘婀锝呯础閹峰棗鍨庢稉?correct / contradiction / ambiguous 娑撳琚妴?- 閺堚偓缂佸牐鐤嗛崚鍡樻殶閻滄澘婀柌鍥╂暏缁嬪绨崠鏍у灲閸掑棔绱崗鍫涒偓浣规付缂?Judge 鐠囶厺绠熺痪鐘蹭焊閻ㄥ嫮绮嶉崥鍫濆經瀵板嫨鈧?- 闁劘鐤?Judge 閸忓牆鍨介弬顓熸Ц閸氾箒袝閸欏﹦娲伴弽鍥︾皑鐎圭儑绱濋崣顏呮箒鐟欙箑寮烽弮鑸靛缂佺喕顓稿鍌溞╅妴?- 瀵ら缚顔呴崥搴ｇ敾娴兼ê鍘涢幎鑺ヮ梾 `final_score_source=judge_semantic_override`閵嗕梗judge_semantic_ambiguous` 娑?`no_programmatic_match`閵?
