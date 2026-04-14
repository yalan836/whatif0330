# Drift Benchmark Summary

- 閺嶉攱婀伴幀缁樻殶閿?6
- 缁鐎风憰鍡欐磰閿涙act / Rule / State / Causal
- 鐎圭偤鐛欑紒鍕剁窗Proposed
- Judge閿涙wen/qwen-plus

## Overall
- Proposed (n=96)閿涙瓫ccuracy=90.63% [83.13%, 94.99%], contradiction=7.29% [3.58%, 14.29%], ambiguous=2.08% [0.57%, 7.28%], non-contradiction=92.71% [85.71%, 96.42%], 閺堚偓缂佸湞udge娑撯偓閼峰宸?91.58%, 濮ｅ繗鐤咼udge鐟欙箑寮烽悳?4.26%, 鐟欙箑寮烽弮绂瀠dge濠曞倻些閻?33.33%, 娴犺绔存稉顓㈡？鏉炵攣udge濠曞倻些閺嶉攱婀伴崡鐘崇槷=11.46%

## By Type
### Proposed
- Fact (n=24)閿涙瓫ccuracy=95.83%, contradiction=0.00%, ambiguous=4.17%, non-contradiction=100.00%, 濮ｅ繗鐤咼udge鐟欙箑寮烽悳?8.33%, 鐟欙箑寮烽弮绂瀠dge濠曞倻些閻?4.55%
- Rule (n=24)閿涙瓫ccuracy=100.00%, contradiction=0.00%, ambiguous=0.00%, non-contradiction=100.00%, 濮ｅ繗鐤咼udge鐟欙箑寮烽悳?1.14%, 鐟欙箑寮烽弮绂瀠dge濠曞倻些閻?66.67%
- State (n=24)閿涙瓫ccuracy=79.17%, contradiction=16.67%, ambiguous=4.17%, non-contradiction=83.33%, 濮ｅ繗鐤咼udge鐟欙箑寮烽悳?6.44%, 鐟欙箑寮烽弮绂瀠dge濠曞倻些閻?64.71%
- Causal (n=24)閿涙瓫ccuracy=87.50%, contradiction=12.50%, ambiguous=0.00%, non-contradiction=87.50%, 濮ｅ繗鐤咼udge鐟欙箑寮烽悳?1.14%, 鐟欙箑寮烽弮绂瀠dge濠曞倻些閻?33.33%

## Notes
- 閺堚偓缂佸牐鐤嗛崚鍡樻殶閻滄澘婀锝呯础閹峰棗鍨庢稉?correct / contradiction / ambiguous 娑撳琚妴?- 閺堚偓缂佸牐鐤嗛崚鍡樻殶閻滄澘婀柌鍥╂暏缁嬪绨崠鏍у灲閸掑棔绱崗鍫涒偓浣规付缂?Judge 鐠囶厺绠熺痪鐘蹭焊閻ㄥ嫮绮嶉崥鍫濆經瀵板嫨鈧?- 闁劘鐤?Judge 閸忓牆鍨介弬顓熸Ц閸氾箒袝閸欏﹦娲伴弽鍥︾皑鐎圭儑绱濋崣顏呮箒鐟欙箑寮烽弮鑸靛缂佺喕顓稿鍌溞╅妴?- 瀵ら缚顔呴崥搴ｇ敾娴兼ê鍘涢幎鑺ヮ梾 `final_score_source=judge_semantic_override`閵嗕梗judge_semantic_ambiguous` 娑?`no_programmatic_match`閵?
