'use strict';

const CHAPTERS = {
  1: 'Xác suất và công thức tính xác suất',
  2: 'Biến ngẫu nhiên và một số luật phân phối xác suất thông dụng',
};

const distTable = (xs, ps, xn = 'X') =>
  `<div class="tbl-wrap"><table class="dist"><tr><th>${xn}</th>${xs.map(v => `<td>${v}</td>`).join('')}</tr><tr><th>P</th>${ps.map(v => `<td>${v}</td>`).join('')}</tr></table></div>`;

const LESSONS = [
/* ======================================================================
   CHƯƠNG 1
   ====================================================================== */
{
  id: 'c1-1', ch: 1, num: '1', title: 'Quy tắc đếm',
  subs: ['1.1 Qui tắc nhân', '1.2 Qui tắc cộng', '1.3 Chỉnh hợp', '1.4 Hoán vị', '1.5 Chỉnh hợp lặp', '1.6 Tổ hợp'],
  sims: ['counting'],
  theory: `
  <h3>1.1 Qui tắc nhân</h3>
  <p>Nếu một công việc được thực hiện qua <b>k giai đoạn liên tiếp</b>, giai đoạn 1 có n₁ cách, giai đoạn 2 có n₂ cách, …, giai đoạn k có n<sub>k</sub> cách thì số cách thực hiện toàn bộ công việc là</p>
  <div class="formula">n = n₁ · n₂ · … · n<sub>k</sub></div>
  <div class="example"><b>Ví dụ.</b> Từ A đến B có 3 con đường, từ B đến C có 4 con đường. Số cách đi từ A đến C (qua B) là 3 · 4 = 12 cách.</div>

  <h3>1.2 Qui tắc cộng</h3>
  <p>Nếu một công việc có thể thực hiện theo <b>một trong k phương án</b> loại trừ nhau, phương án i có n<sub>i</sub> cách, thì số cách thực hiện công việc là</p>
  <div class="formula">n = n₁ + n₂ + … + n<sub>k</sub></div>
  <div class="example"><b>Ví dụ.</b> Đi từ Hà Nội vào TP.HCM có thể chọn 1 trong 5 chuyến bay hoặc 1 trong 3 chuyến tàu: có 5 + 3 = 8 cách.</div>

  <h3>1.3 Chỉnh hợp</h3>
  <p>Một <b>chỉnh hợp chập k của n phần tử</b> (1 ≤ k ≤ n) là một bộ <i>có thứ tự</i> gồm k phần tử <i>khác nhau</i> lấy từ n phần tử đã cho. Số chỉnh hợp:</p>
  <div class="formula">${An('n', 'k')} = ${F('n!', '(n − k)!')} = n(n − 1)(n − 2)…(n − k + 1)</div>
  <div class="example"><b>Ví dụ.</b> Một câu lạc bộ có 10 người, bầu 1 chủ nhiệm và 1 phó chủ nhiệm: ${An(10, 2)} = 10 · 9 = 90 cách.</div>

  <h3>1.4 Hoán vị</h3>
  <p>Một <b>hoán vị của n phần tử</b> là một cách sắp xếp n phần tử đó theo một thứ tự nhất định (chỉnh hợp chập n của n).</p>
  <div class="formula">P<sub>n</sub> = n! = 1 · 2 · 3 · … · n &nbsp;&nbsp; (quy ước 0! = 1)</div>
  <div class="example"><b>Ví dụ.</b> Số cách xếp 5 cuốn sách khác nhau lên một giá: P₅ = 5! = 120.</div>
  <div class="perm-anim" data-n="5"></div>

  <h3>1.5 Chỉnh hợp lặp</h3>
  <p>Một <b>chỉnh hợp lặp chập k của n phần tử</b> là một bộ có thứ tự gồm k phần tử lấy từ n phần tử, các phần tử <i>có thể lặp lại</i>.</p>
  <div class="formula">${AR('n', 'k')} = n<sup>k</sup></div>
  <div class="example"><b>Ví dụ.</b> Số các số có 3 chữ số được lập từ {1, 2, 3, 4, 5} (cho phép trùng chữ số): 5³ = 125.</div>

  <h3>1.6 Tổ hợp</h3>
  <p>Một <b>tổ hợp chập k của n phần tử</b> (0 ≤ k ≤ n) là một tập con gồm k phần tử của tập n phần tử (<i>không quan tâm thứ tự</i>).</p>
  <div class="formula">${Cn('n', 'k')} = ${F('n!', 'k!(n − k)!')} = ${F(An('n', 'k'), 'k!')}</div>
  <p>Tính chất: ${Cn('n', 'k')} = ${Cn('n', 'n−k')}; &nbsp; ${Cn('n', 'k')} = ${Cn('n−1', 'k−1')} + ${Cn('n−1', 'k')} (tam giác Pascal); &nbsp; ${Cn('n', 0)} + ${Cn('n', 1)} + … + ${Cn('n', 'n')} = 2<sup>n</sup>.</p>
  <div class="example"><b>Ví dụ.</b> Chọn 3 người từ 10 người đi dự hội nghị: ${Cn(10, 3)} = ${F('10 · 9 · 8', '3!')} = 120 cách.</div>
  <div class="note"><b>Mẹo phân biệt:</b> Có quan tâm thứ tự không? — <i>Có</i>: chỉnh hợp (lấy hết n phần tử → hoán vị; được lặp → chỉnh hợp lặp). <i>Không</i>: tổ hợp.</div>`,
  ex: [
    { q: 'Có bao nhiêu số tự nhiên gồm 4 chữ số <b>đôi một khác nhau</b> được lập từ các chữ số 1, 2, 3, 4, 5, 6?',
      a: `<p>Mỗi số là một bộ <i>có thứ tự</i> gồm 4 chữ số khác nhau lấy từ 6 chữ số ⇒ là một chỉnh hợp chập 4 của 6.</p>
          <p class="m">${An(6, 4)} = 6 · 5 · 4 · 3 = <b>360</b> số.</p>` },
    { q: 'Lớp có 30 học sinh. Có bao nhiêu cách chọn ra một ban cán sự gồm 1 lớp trưởng, 1 lớp phó và 1 thủ quỹ (không kiêm nhiệm)?',
      a: `<p>Ba chức vụ khác nhau nên thứ tự có ý nghĩa ⇒ chỉnh hợp chập 3 của 30.</p><p class="m">${An(30, 3)} = 30 · 29 · 28 = <b>24 360</b> cách.</p>` },
    { q: 'Lớp có 30 học sinh. Có bao nhiêu cách chọn 3 học sinh đi trực nhật?',
      a: `<p>Ba bạn trực nhật như nhau, không phân biệt thứ tự ⇒ tổ hợp chập 3 của 30.</p><p class="m">${Cn(30, 3)} = ${F('30 · 29 · 28', '3!')} = <b>4 060</b> cách.</p>
          <p>So sánh với bài 2: ${An(30, 3)} = 3! · ${Cn(30, 3)}.</p>` },
    { q: 'Một biển số xe gồm 2 chữ cái (chọn trong 26 chữ cái) đứng trước và 4 chữ số (0–9) đứng sau. Có thể lập được bao nhiêu biển số?',
      a: `<p>Mỗi vị trí chữ cái có 26 cách, mỗi vị trí chữ số có 10 cách, các ký tự có thể trùng nhau (chỉnh hợp lặp). Theo qui tắc nhân:</p>
          <p class="m">26² · 10⁴ = 676 · 10 000 = <b>6 760 000</b> biển số.</p>` },
    { q: 'Thực đơn có 5 món gà, 4 món cá và 3 món chay. Một người chọn đúng 1 món. Hỏi có bao nhiêu cách chọn?',
      a: `<p>Ba phương án (gà / cá / chay) loại trừ nhau ⇒ qui tắc cộng: 5 + 4 + 3 = <b>12</b> cách.</p>` },
    { q: 'Xếp 5 người (trong đó có A và B) ngồi thành một hàng ngang 5 ghế. Có bao nhiêu cách xếp sao cho A và B ngồi cạnh nhau? Không cạnh nhau?',
      a: `<p>Coi A, B là một "khối" ⇒ còn 4 phần tử, xếp có 4! = 24 cách. Trong khối, A và B đổi chỗ được 2! = 2 cách.</p>
          <p class="m">Cạnh nhau: 4! · 2! = <b>48</b> cách. &nbsp; Không cạnh nhau: 5! − 48 = 120 − 48 = <b>72</b> cách.</p>` },
    { q: 'Một nhóm có 6 nam và 4 nữ. Có bao nhiêu cách chọn 3 người sao cho có <b>ít nhất 1 nữ</b>?',
      a: `<p><b>Cách 1 (phần bù):</b> Số cách chọn bất kỳ trừ số cách chọn toàn nam:</p>
          <p class="m">${Cn(10, 3)} − ${Cn(6, 3)} = 120 − 20 = <b>100</b>.</p>
          <p><b>Cách 2 (trực tiếp):</b> 1 nữ 2 nam + 2 nữ 1 nam + 3 nữ:</p>
          <p class="m">${Cn(4, 1)}${Cn(6, 2)} + ${Cn(4, 2)}${Cn(6, 1)} + ${Cn(4, 3)} = 60 + 36 + 4 = 100.</p>` },
    { q: 'Có bao nhiêu số <b>chẵn</b> gồm 3 chữ số khác nhau được lập từ các chữ số 0, 1, 2, 3, 4, 5?',
      a: `<p>Số có dạng <span class="m">abc</span>, a ≠ 0, c ∈ {0, 2, 4}.</p>
          <ul><li>c = 0: a có 5 cách (1–5), b có 4 cách ⇒ 20 số.</li>
          <li>c ∈ {2, 4} (2 cách): a ≠ 0 và a ≠ c ⇒ 4 cách; b khác a, c ⇒ 4 cách ⇒ 2 · 4 · 4 = 32 số.</li></ul>
          <p>Tổng (qui tắc cộng): 20 + 32 = <b>52</b> số.</p>` },
  ],
},
{
  id: 'c1-2', ch: 1, num: '2', title: 'Phép thử và biến cố',
  subs: ['2.1 Khái niệm phép thử và biến cố', '2.2 Phân loại biến cố', '2.3 Mối quan hệ giữa các biến cố'],
  sims: ['venn'],
  theory: `
  <h3>2.1 Khái niệm phép thử và biến cố</h3>
  <p><b>Phép thử</b> là việc thực hiện một nhóm điều kiện để quan sát một hiện tượng nào đó, mà kết quả không thể đoán trước chắc chắn (vd: tung đồng xu, gieo xúc xắc, rút một lá bài).</p>
  <p><b>Không gian mẫu</b> Ω là tập hợp tất cả các kết quả có thể xảy ra của phép thử; mỗi kết quả ω ∈ Ω gọi là một <b>biến cố sơ cấp</b>.
  <b>Biến cố</b> là một tập con của Ω — ta nói biến cố A xảy ra nếu kết quả của phép thử thuộc A.</p>
  <div class="example"><b>Ví dụ.</b> Gieo một con xúc xắc: Ω = {1, 2, 3, 4, 5, 6}. Biến cố A = "ra mặt chẵn" = {2, 4, 6}.</div>

  <h3>2.2 Phân loại biến cố</h3>
  <ul>
    <li><b>Biến cố chắc chắn</b> (Ω): luôn xảy ra khi thực hiện phép thử.</li>
    <li><b>Biến cố không thể</b> (∅): không bao giờ xảy ra.</li>
    <li><b>Biến cố ngẫu nhiên</b>: có thể xảy ra hoặc không xảy ra.</li>
  </ul>

  <h3>2.3 Mối quan hệ giữa các biến cố</h3>
  <ul>
    <li><b>Kéo theo</b> A ⊂ B: A xảy ra thì B xảy ra. <b>Bằng nhau</b> A = B nếu A ⊂ B và B ⊂ A.</li>
    <li><b>Tổng</b> A + B (A ∪ B): xảy ra khi <i>ít nhất một</i> trong A, B xảy ra.</li>
    <li><b>Tích</b> AB (A ∩ B): xảy ra khi <i>cả</i> A và B cùng xảy ra.</li>
    <li><b>Hiệu</b> A ∖ B: A xảy ra nhưng B không xảy ra (A ∖ B = A${OL('B')}).</li>
    <li><b>Xung khắc</b>: A và B không thể cùng xảy ra, AB = ∅.</li>
    <li><b>Đối lập</b>: ${OL('A')} là biến cố "A không xảy ra"; A + ${OL('A')} = Ω, A${OL('A')} = ∅.</li>
    <li><b>Nhóm đầy đủ</b>: A₁, A₂, …, Aₙ đôi một xung khắc và A₁ + A₂ + … + Aₙ = Ω.</li>
    <li><b>Độc lập</b>: việc xảy ra hay không của biến cố này không ảnh hưởng tới xác suất của biến cố kia.</li>
  </ul>
  <div class="formula">Luật De Morgan: &nbsp; ${OL('A + B')} = ${OL('A')} · ${OL('B')}, &nbsp;&nbsp; ${OL('AB')} = ${OL('A')} + ${OL('B')}</div>
  <div class="note">Hai biến cố đối lập thì xung khắc, nhưng hai biến cố xung khắc chưa chắc đối lập.</div>`,
  ex: [
    { q: 'Gieo một con xúc xắc. Gọi A = "ra mặt chẵn", B = "ra mặt có số chấm ≥ 4". Hãy liệt kê các biến cố A + B, AB, ' + OL('A') + ', A ∖ B.',
      a: `<p>A = {2, 4, 6}, B = {4, 5, 6}.</p>
          <ul><li>A + B = {2, 4, 5, 6}</li><li>AB = {4, 6}</li><li>${OL('A')} = {1, 3, 5}</li><li>A ∖ B = {2}</li></ul>
          <p>Có thể kiểm tra lại bằng mô phỏng sơ đồ Venn phía trên.</p>` },
    { q: 'Ba xạ thủ mỗi người bắn một phát. Gọi Aᵢ = "người thứ i bắn trúng" (i = 1, 2, 3). Biểu diễn các biến cố: a) cả ba đều trúng; b) có ít nhất một người trúng; c) có đúng một người trúng; d) không ai trúng.',
      a: `<ul class="m"><li>a) A₁A₂A₃</li><li>b) A₁ + A₂ + A₃</li>
          <li>c) A₁${OL('A₂')}${OL('A₃')} + ${OL('A₁')}A₂${OL('A₃')} + ${OL('A₁')}${OL('A₂')}A₃</li>
          <li>d) ${OL('A₁')}${OL('A₂')}${OL('A₃')} &nbsp;(= ${OL('A₁ + A₂ + A₃')} theo De Morgan — đối lập với b)</li></ul>` },
    { q: 'Tung một đồng xu 3 lần. Mô tả không gian mẫu. Liệt kê biến cố A = "có ít nhất 2 lần sấp" và biến cố đối lập của nó.',
      a: `<p>Ω = {SSS, SSN, SNS, NSS, SNN, NSN, NNS, NNN} — có 2³ = 8 kết quả.</p>
          <p>A = {SSS, SSN, SNS, NSS}. &nbsp; ${OL('A')} = "có nhiều nhất 1 lần sấp" = {SNN, NSN, NNS, NNN}.</p>` },
    { q: 'Cho A, B, C là ba biến cố. Biểu diễn: a) chỉ có A xảy ra; b) có đúng hai biến cố xảy ra; c) không quá một biến cố xảy ra.',
      a: `<ul class="m"><li>a) A${OL('B')}${OL('C')}</li>
          <li>b) AB${OL('C')} + A${OL('B')}C + ${OL('A')}BC</li>
          <li>c) ${OL('A')}${OL('B')}${OL('C')} + A${OL('B')}${OL('C')} + ${OL('A')}B${OL('C')} + ${OL('A')}${OL('B')}C</li></ul>` },
    { q: 'Gieo một con xúc xắc. Các biến cố A = {1}, B = {2} có xung khắc không? Có đối lập không? Các biến cố "mặt chẵn", "mặt lẻ" thì sao?',
      a: `<p>A và B xung khắc (AB = ∅) nhưng <b>không</b> đối lập vì A + B = {1, 2} ≠ Ω.</p>
          <p>"Mặt chẵn" và "mặt lẻ" vừa xung khắc vừa có tổng là Ω ⇒ chúng <b>đối lập</b> (và lập thành một nhóm đầy đủ).</p>` },
  ],
},
{
  id: 'c1-3', ch: 1, num: '3', title: 'Định nghĩa xác suất',
  subs: ['3.1 Định nghĩa cổ điển', '3.2 Định nghĩa thống kê', '3.3 Định nghĩa hình học', '3.4 Ý nghĩa và tính chất'],
  sims: ['freq', 'meeting'],
  theory: `
  <h3>3.1 Định nghĩa xác suất theo cổ điển</h3>
  <p>Giả sử phép thử có n kết quả <b>đồng khả năng</b>, trong đó có m kết quả thuận lợi cho biến cố A. Khi đó</p>
  <div class="formula">P(A) = ${F('m', 'n')} = ${F('số kết quả thuận lợi cho A', 'số kết quả có thể')}</div>
  <div class="example"><b>Ví dụ.</b> Gieo xúc xắc cân đối, P(ra mặt chẵn) = 3/6 = 0.5.</div>
  <p>Hạn chế: chỉ áp dụng khi số kết quả <i>hữu hạn</i> và <i>đồng khả năng</i>.</p>

  <h3>3.2 Định nghĩa xác suất theo quan điểm thống kê</h3>
  <p>Thực hiện phép thử n lần, biến cố A xuất hiện m lần. <b>Tần suất</b> của A là f<sub>n</sub>(A) = m/n. Khi n đủ lớn, tần suất dao động quanh một số cố định — số đó là xác suất của A:</p>
  <div class="formula">P(A) ≈ f<sub>n</sub>(A) = ${F('m', 'n')} &nbsp;(khi n đủ lớn)</div>
  <div class="tbl-wrap"><table class="tbl"><tr><th>Người thí nghiệm</th><th>Số lần tung</th><th>Số lần sấp</th><th>Tần suất</th></tr>
    <tr><td>Buffon</td><td>4 040</td><td>2 048</td><td>0.5069</td></tr>
    <tr><td>Pearson</td><td>12 000</td><td>6 019</td><td>0.5016</td></tr>
    <tr><td>Pearson</td><td>24 000</td><td>12 012</td><td>0.5005</td></tr></table></div>

  <h3>3.3 Định nghĩa xác suất bằng hình học</h3>
  <p>Giả sử không gian mẫu là một miền hình học Ω có độ đo hữu hạn (độ dài, diện tích, thể tích), và điểm được chọn "ngẫu nhiên" trong Ω. Nếu A ứng với miền con S<sub>A</sub> ⊂ Ω thì</p>
  <div class="formula">P(A) = ${F('độ đo(S<sub>A</sub>)', 'độ đo(Ω)')}</div>
  <div class="example"><b>Ví dụ.</b> Chọn ngẫu nhiên một điểm trong hình vuông cạnh 2; xác suất điểm đó nằm trong hình tròn nội tiếp là π·1² / 2² = π/4 ≈ 0.785.</div>

  <h3>3.4 Ý nghĩa và tính chất</h3>
  <p>Xác suất là con số đặc trưng cho <b>khả năng xảy ra khách quan</b> của một biến cố.</p>
  <ul>
    <li>0 ≤ P(A) ≤ 1 với mọi biến cố A; &nbsp; P(Ω) = 1, P(∅) = 0.</li>
    <li>Nếu A ⊂ B thì P(A) ≤ P(B).</li>
    <li>P(${OL('A')}) = 1 − P(A).</li>
  </ul>`,
  ex: [
    { q: 'Gieo đồng thời hai con xúc xắc cân đối. Tính xác suất để tổng số chấm bằng 7.',
      a: `<p>Số kết quả đồng khả năng: n = 6 · 6 = 36.</p>
          <p>Kết quả thuận lợi: (1,6), (2,5), (3,4), (4,3), (5,2), (6,1) ⇒ m = 6.</p><p class="m">P = 6/36 = <b>1/6 ≈ 0.1667</b>.</p>` },
    { q: 'Một hộp có 6 bi đỏ và 4 bi xanh. Lấy ngẫu nhiên 3 bi. Tính xác suất lấy được đúng 2 bi đỏ.',
      a: `<p class="m">n = ${Cn(10, 3)} = 120; &nbsp; m = ${Cn(6, 2)} · ${Cn(4, 1)} = 15 · 4 = 60.</p><p class="m">P = 60/120 = <b>0.5</b>.</p>` },
    { q: 'Xếp ngẫu nhiên 5 người thành một hàng ngang. Tính xác suất để hai người A và B đứng cạnh nhau.',
      a: `<p>n = 5! = 120; m = 4! · 2! = 48 (xem bài tập 6 của mục 1).</p><p class="m">P = 48/120 = <b>0.4</b>.</p>` },
    { q: 'Xếp ngẫu nhiên 4 quyển sách Toán khác nhau và 3 quyển sách Văn khác nhau lên một giá. Tính xác suất để 4 quyển sách Toán đứng cạnh nhau.',
      a: `<p>n = 7! = 5040. Coi 4 quyển Toán là một khối ⇒ có 4 phần tử (khối + 3 quyển Văn): 4! cách; trong khối có 4! cách ⇒ m = 4! · 4! = 576.</p>
          <p class="m">P = 576 / 5040 = <b>4/35 ≈ 0.1143</b>.</p>` },
    { q: 'Hai người hẹn gặp nhau tại một địa điểm trong khoảng từ 12h đến 13h. Mỗi người đến ngẫu nhiên trong khoảng thời gian đó và người đến trước sẽ chờ 15 phút rồi đi. Tính xác suất để hai người gặp nhau.',
      a: `<p>Gọi x, y (phút) là thời điểm đến của hai người, (x, y) phân bố đều trong hình vuông [0, 60]², diện tích 60² = 3600.</p>
          <p>Hai người gặp nhau ⇔ |x − y| ≤ 15. Phần bù gồm hai tam giác vuông cân cạnh 45 ⇒ diện tích 45² = 2025.</p>
          <p class="m">P = ${F('3600 − 2025', '3600')} = 1 − (45/60)² = <b>7/16 = 0.4375</b>.</p>
          <p>Hãy dùng mô phỏng "bài toán hẹn gặp" ở trên với t = 15 để kiểm chứng.</p>` },
    { q: 'Buffon tung đồng xu 4040 lần thấy có 2048 lần sấp. Tính tần suất xuất hiện mặt sấp và nhận xét.',
      a: `<p class="m">f = 2048 / 4040 ≈ <b>0.5069</b>.</p><p>Tần suất rất gần 0.5 = xác suất lý thuyết; số lần tung càng lớn thì tần suất càng ổn định quanh 0.5 (định nghĩa thống kê, luật số lớn).</p>` },
  ],
},
{
  id: 'c1-4', ch: 1, num: '4', title: 'Công thức tính xác suất',
  subs: ['4.1 Công thức cộng', '4.2 Công thức nhân', '4.3 Toàn phần và Bayes', '4.4 Công thức Bernoulli'],
  sims: ['bayes', 'bernoulli'],
  theory: `
  <h3>4.1 Công thức cộng</h3>
  <div class="formula">P(A + B) = P(A) + P(B) − P(AB)</div>
  <p>Nếu A, B <b>xung khắc</b>: P(A + B) = P(A) + P(B). Với ba biến cố:</p>
  <div class="formula">P(A + B + C) = P(A) + P(B) + P(C) − P(AB) − P(AC) − P(BC) + P(ABC)</div>
  <p>Hệ quả: P(${OL('A')}) = 1 − P(A); nếu A₁, …, Aₙ lập thành nhóm đầy đủ thì ΣP(Aᵢ) = 1.</p>

  <h3>4.2 Công thức nhân</h3>
  <p><b>Xác suất có điều kiện</b> của A khi biết B đã xảy ra (P(B) &gt; 0):</p>
  <div class="formula">P(A | B) = ${F('P(AB)', 'P(B)')}</div>
  <div class="formula">P(AB) = P(A) · P(B | A) = P(B) · P(A | B)</div>
  <p>A, B <b>độc lập</b> ⇔ P(AB) = P(A)·P(B). Mở rộng: P(A₁A₂…Aₙ) = P(A₁)·P(A₂ | A₁)·…·P(Aₙ | A₁…Aₙ₋₁).</p>

  <h3>4.3 Công thức xác suất toàn phần và công thức Bayes</h3>
  <p>Giả sử H₁, H₂, …, Hₙ là một <b>nhóm đầy đủ</b> các biến cố (gọi là các giả thiết) và A là một biến cố bất kỳ.</p>
  <div class="formula">Toàn phần: &nbsp; P(A) = P(H₁)P(A | H₁) + P(H₂)P(A | H₂) + … + P(Hₙ)P(A | Hₙ)</div>
  <div class="formula">Bayes: &nbsp; P(Hᵢ | A) = ${F('P(Hᵢ) · P(A | Hᵢ)', 'P(A)')}, &nbsp; i = 1, …, n</div>
  <p>P(Hᵢ) gọi là xác suất <i>tiên nghiệm</i>, P(Hᵢ | A) là xác suất <i>hậu nghiệm</i> (sau khi đã biết A xảy ra).</p>

  <h3>4.4 Công thức Bernoulli</h3>
  <p>Thực hiện n phép thử <b>độc lập</b>, trong mỗi phép thử biến cố A xảy ra với xác suất p không đổi (lược đồ Bernoulli). Xác suất để A xảy ra đúng k lần:</p>
  <div class="formula">Pₙ(k) = ${Cn('n', 'k')} p<sup>k</sup> q<sup>n−k</sup>, &nbsp; q = 1 − p, &nbsp; k = 0, 1, …, n</div>
  <p><b>Số lần có khả năng nhất</b> k₀ thỏa mãn: &nbsp; <span class="m">np − q ≤ k₀ ≤ np + p</span>.</p>`,
  ex: [
    { q: 'Rút ngẫu nhiên 1 lá từ bộ bài 52 lá. Tính xác suất rút được lá Cơ hoặc lá K.',
      a: `<p>A = "lá Cơ": P(A) = 13/52; B = "lá K": P(B) = 4/52; AB = "K Cơ": P(AB) = 1/52.</p>
          <p class="m">P(A + B) = ${F(13, 52)} + ${F(4, 52)} − ${F(1, 52)} = ${F(16, 52)} = <b>4/13 ≈ 0.3077</b>.</p>` },
    { q: 'Hai xạ thủ độc lập mỗi người bắn một phát, xác suất bắn trúng lần lượt là 0.8 và 0.7. Tính xác suất: a) có ít nhất một người bắn trúng; b) có đúng một người bắn trúng.',
      a: `<p>a) P = 1 − P(${OL('A₁')}${OL('A₂')}) = 1 − 0.2 · 0.3 = <b>0.94</b>.</p>
          <p>b) P(A₁${OL('A₂')} + ${OL('A₁')}A₂) = 0.8 · 0.3 + 0.2 · 0.7 = 0.24 + 0.14 = <b>0.38</b>.</p>` },
    { q: 'Hộp có 5 bi trắng và 3 bi đen. Lấy lần lượt 2 bi không hoàn lại. Tính xác suất cả hai bi đều trắng.',
      a: `<p>Gọi Tᵢ = "bi thứ i màu trắng". Theo công thức nhân:</p>
          <p class="m">P(T₁T₂) = P(T₁) · P(T₂ | T₁) = ${F(5, 8)} · ${F(4, 7)} = ${F(20, 56)} = <b>5/14 ≈ 0.3571</b>.</p>
          <p>(Kiểm tra bằng định nghĩa cổ điển: ${Cn(5, 2)} / ${Cn(8, 2)} = 10/28 = 5/14.)</p>` },
    { q: 'Ba máy sản xuất lần lượt 50%, 30%, 20% tổng số sản phẩm của nhà máy, tỷ lệ phế phẩm tương ứng là 1%, 2%, 3%. Lấy ngẫu nhiên một sản phẩm. a) Tính xác suất đó là phế phẩm. b) Biết sản phẩm lấy ra là phế phẩm, tính xác suất nó do máy 3 sản xuất.',
      a: `<p>Hᵢ = "sản phẩm do máy i sản xuất" (nhóm đầy đủ), A = "phế phẩm".</p>
          <p class="m">a) P(A) = 0.5·0.01 + 0.3·0.02 + 0.2·0.03 = 0.005 + 0.006 + 0.006 = <b>0.017</b>.</p>
          <p class="m">b) P(H₃ | A) = ${F('0.2 · 0.03', '0.017')} = ${F('0.006', '0.017')} ≈ <b>0.3529</b>.</p>
          <p>Nhập số liệu vào mô phỏng Bayes (nút "Ba máy sản xuất") để xem cả 3 xác suất hậu nghiệm.</p>` },
    { q: 'Một bệnh có tỷ lệ mắc trong cộng đồng là 1%. Xét nghiệm cho kết quả dương tính với 95% người bệnh và dương tính (giả) với 5% người không bệnh. Một người xét nghiệm dương tính, xác suất người đó thực sự mắc bệnh là bao nhiêu?',
      a: `<p>H₁ = "có bệnh" (0.01), H₂ = "không bệnh" (0.99), A = "dương tính".</p>
          <p class="m">P(A) = 0.01·0.95 + 0.99·0.05 = 0.0095 + 0.0495 = 0.059.</p>
          <p class="m">P(H₁ | A) = 0.0095 / 0.059 ≈ <b>0.161</b>.</p>
          <p>Chỉ khoảng 16% — vì bệnh hiếm nên phần lớn kết quả dương tính là dương tính giả. Đây là ví dụ kinh điển cho ý nghĩa của công thức Bayes.</p>` },
    { q: 'Một xạ thủ có xác suất bắn trúng mỗi phát là 0.6. Bắn độc lập 5 phát. Tính xác suất: a) trúng đúng 3 phát; b) trúng ít nhất 1 phát; c) số phát trúng có khả năng nhất.',
      a: `<p class="m">a) P₅(3) = ${Cn(5, 3)}(0.6)³(0.4)² = 10 · 0.216 · 0.16 = <b>0.3456</b>.</p>
          <p class="m">b) P = 1 − P₅(0) = 1 − 0.4⁵ = 1 − 0.01024 = <b>0.98976</b>.</p>
          <p class="m">c) np − q = 3 − 0.4 = 2.6 ≤ k₀ ≤ np + p = 3.6 ⇒ <b>k₀ = 3</b>.</p>` },
    { q: 'Một bài thi trắc nghiệm có 10 câu, mỗi câu có 4 phương án trong đó chỉ 1 phương án đúng. Một thí sinh chọn ngẫu nhiên tất cả các câu. Tính xác suất thí sinh trả lời đúng ít nhất 8 câu.',
      a: `<p>Lược đồ Bernoulli với n = 10, p = 0.25, q = 0.75.</p>
          <p class="m">P = P₁₀(8) + P₁₀(9) + P₁₀(10) = ${Cn(10, 8)}(0.25)⁸(0.75)² + ${Cn(10, 9)}(0.25)⁹(0.75) + (0.25)¹⁰</p>
          <p class="m">≈ 0.000386 + 0.0000286 + 0.00000095 ≈ <b>0.000416</b>.</p>` },
  ],
},
{
  id: 'c1-bt', ch: 1, title: 'Bài tập chương 1', bt: true,
  ex: [
    { q: 'Một nhóm có 10 người gồm 6 nam và 4 nữ. Chọn ngẫu nhiên 4 người. Tính xác suất trong 4 người được chọn có đúng 2 nữ.',
      a: `<p class="m">P = ${F(Cn(4, 2) + ' · ' + Cn(6, 2), Cn(10, 4))} = ${F('6 · 15', '210')} = ${F(90, 210)} = <b>3/7 ≈ 0.4286</b>.</p>` },
    { q: 'Ba sinh viên cùng dự thi một cách độc lập, xác suất thi đỗ của họ lần lượt là 0.9; 0.8; 0.7. Tính xác suất: a) có đúng 2 người đỗ; b) có ít nhất 1 người đỗ.',
      a: `<p class="m">a) P = 0.9·0.8·0.3 + 0.9·0.2·0.7 + 0.1·0.8·0.7 = 0.216 + 0.126 + 0.056 = <b>0.398</b>.</p>
          <p class="m">b) P = 1 − 0.1·0.2·0.3 = 1 − 0.006 = <b>0.994</b>.</p>` },
    { q: 'Hộp I có 3 bi trắng, 7 bi đỏ; hộp II có 6 bi trắng, 4 bi đỏ. Chọn ngẫu nhiên một hộp rồi từ đó lấy ngẫu nhiên 1 bi. a) Tính xác suất được bi trắng. b) Biết bi lấy ra là bi trắng, tính xác suất bi đó thuộc hộp I.',
      a: `<p>H₁, H₂: chọn hộp I, II (mỗi hộp xác suất 0.5); A = "bi trắng".</p>
          <p class="m">a) P(A) = 0.5 · 0.3 + 0.5 · 0.6 = <b>0.45</b>.</p>
          <p class="m">b) P(H₁ | A) = 0.15 / 0.45 = <b>1/3</b>.</p>` },
    { q: 'Gieo đồng thời 3 đồng xu cân đối. Tính xác suất có ít nhất 2 đồng xu sấp.',
      a: `<p>Ω có 8 kết quả đồng khả năng; thuận lợi: SSN, SNS, NSS, SSS ⇒ m = 4.</p><p class="m">P = 4/8 = <b>0.5</b>.</p>
          <p>Hoặc dùng Bernoulli: P₃(2) + P₃(3) = 3/8 + 1/8 = 1/2.</p>` },
    { q: 'Tỷ lệ sản phẩm loại A của một nhà máy là 80%. Kiểm tra ngẫu nhiên 10 sản phẩm. Tìm số sản phẩm loại A có khả năng nhất và tính xác suất tương ứng.',
      a: `<p class="m">np − q = 8 − 0.2 = 7.8 ≤ k₀ ≤ np + p = 8.8 ⇒ <b>k₀ = 8</b>.</p>
          <p class="m">P₁₀(8) = ${Cn(10, 8)}(0.8)⁸(0.2)² = 45 · 0.16777 · 0.04 ≈ <b>0.302</b>.</p>` },
    { q: 'Một người quên chữ số cuối cùng của số điện thoại nên bấm ngẫu nhiên. Tính xác suất người đó bấm đúng số mà không phải thử quá 3 lần (các lần bấm chọn chữ số khác nhau).',
      a: `<p>Gọi Aᵢ = "bấm đúng ở lần thứ i". A = A₁ + ${OL('A₁')}A₂ + ${OL('A₁')}${OL('A₂')}A₃ (các biến cố xung khắc).</p>
          <p class="m">P(A) = ${F(1, 10)} + ${F(9, 10)}·${F(1, 9)} + ${F(9, 10)}·${F(8, 9)}·${F(1, 8)} = 0.1 + 0.1 + 0.1 = <b>0.3</b>.</p>` },
    { q: 'Ba người cùng bắn vào một mục tiêu với xác suất trúng tương ứng 0.6; 0.7; 0.8 (độc lập). Biết rằng có đúng 2 viên trúng. Tính xác suất người thứ nhất bắn trượt.',
      a: `<p>B = "có đúng 2 viên trúng":</p>
          <p class="m">P(B) = 0.6·0.7·0.2 + 0.6·0.3·0.8 + 0.4·0.7·0.8 = 0.084 + 0.144 + 0.224 = 0.452.</p>
          <p>Người 1 trượt và có đúng 2 viên trúng ⇔ ${OL('A₁')}A₂A₃: xác suất 0.224.</p>
          <p class="m">P(${OL('A₁')} | B) = 0.224 / 0.452 ≈ <b>0.4956</b>.</p>` },
  ],
},

/* ======================================================================
   CHƯƠNG 2
   ====================================================================== */
{
  id: 'c2-1', ch: 2, num: '1', title: 'Biến ngẫu nhiên và luật phân phối xác suất',
  subs: ['1.1 Khái niệm và phân loại biến ngẫu nhiên', '1.2 Hàm mật độ xác suất', '1.3 Hàm phân phối xác suất'],
  sims: ['discreteRV', 'contDist'],
  theory: `
  <h3>1.1 Khái niệm và phân loại biến ngẫu nhiên</h3>
  <p><b>Biến ngẫu nhiên</b> (BNN) là đại lượng nhận các giá trị thực tùy thuộc vào kết quả của phép thử (một hàm X: Ω → ℝ). Ký hiệu BNN bằng chữ in hoa X, Y, Z…; giá trị của chúng bằng chữ thường x, y, z…</p>
  <ul>
    <li><b>BNN rời rạc</b>: tập giá trị hữu hạn hoặc đếm được (số chấm xúc xắc, số phế phẩm, số cuộc gọi…).</li>
    <li><b>BNN liên tục</b>: tập giá trị lấp đầy một khoảng trên trục số (chiều cao, thời gian chờ, tuổi thọ…).</li>
  </ul>
  <p>Luật phân phối của BNN rời rạc được cho bởi <b>bảng phân phối xác suất</b>:</p>
  ${distTable(['x₁', 'x₂', '…', 'xₙ'], ['p₁', 'p₂', '…', 'pₙ'])}
  <p>trong đó pᵢ = P(X = xᵢ) ≥ 0 và Σpᵢ = 1.</p>

  <h3>1.2 Hàm mật độ xác suất</h3>
  <p>BNN liên tục X có <b>hàm mật độ</b> f(x) nếu:</p>
  <div class="formula">f(x) ≥ 0 &nbsp;∀x; &nbsp;&nbsp; ${INT('−∞', '+∞')} f(x)dx = 1; &nbsp;&nbsp; P(a &lt; X &lt; b) = ${INT('a', 'b')} f(x)dx</div>
  <p>Với BNN liên tục, P(X = a) = 0 nên P(a ≤ X ≤ b) = P(a &lt; X &lt; b). Về mặt hình học, P(a &lt; X &lt; b) là <b>diện tích</b> dưới đường cong f(x) trên đoạn [a, b] (xem mô phỏng).</p>

  <h3>1.3 Hàm phân phối xác suất</h3>
  <div class="formula">F(x) = P(X &lt; x), &nbsp; x ∈ ℝ</div>
  <ul>
    <li>0 ≤ F(x) ≤ 1; F(x) không giảm; F(−∞) = 0, F(+∞) = 1.</li>
    <li>P(a ≤ X &lt; b) = F(b) − F(a).</li>
    <li>BNN rời rạc: F(x) = Σ<sub>xᵢ &lt; x</sub> pᵢ — đồ thị dạng bậc thang.</li>
    <li>BNN liên tục: F(x) = ${INT('−∞', 'x')} f(t)dt và F′(x) = f(x).</li>
  </ul>`,
  ex: [
    { q: 'Một hộp có 6 sản phẩm trong đó có 2 phế phẩm. Lấy ngẫu nhiên 2 sản phẩm. Gọi X là số phế phẩm lấy được. Lập bảng phân phối xác suất và tìm hàm phân phối F(x) của X.',
      a: `<p class="m">P(X=0) = ${F(Cn(4, 2), Cn(6, 2))} = ${F(6, 15)}; &nbsp; P(X=1) = ${F(Cn(2, 1) + Cn(4, 1), Cn(6, 2))} = ${F(8, 15)}; &nbsp; P(X=2) = ${F(Cn(2, 2), Cn(6, 2))} = ${F(1, 15)}.</p>
          ${distTable([0, 1, 2], ['6/15', '8/15', '1/15'])}
          <p class="m">F(x) = 0 nếu x ≤ 0; &nbsp; 6/15 nếu 0 &lt; x ≤ 1; &nbsp; 14/15 nếu 1 &lt; x ≤ 2; &nbsp; 1 nếu x &gt; 2.</p>
          <p>Bấm nút "Số phế phẩm" trong mô phỏng để xem đồ thị bậc thang của F(x).</p>` },
    { q: 'BNN X có hàm mật độ f(x) = kx² với x ∈ [0, 3] và f(x) = 0 với x ∉ [0, 3]. a) Tìm k. b) Tính P(1 &lt; X &lt; 2). c) Tìm hàm phân phối F(x).',
      a: `<p class="m">a) ${INT(0, 3)} kx²dx = k · ${F(27, 3)} = 9k = 1 ⇒ <b>k = 1/9</b>.</p>
          <p class="m">b) P(1 &lt; X &lt; 2) = ${INT(1, 2)} ${F('x²', 9)}dx = ${F('8 − 1', 27)} = <b>7/27 ≈ 0.2593</b>.</p>
          <p class="m">c) F(x) = 0 nếu x ≤ 0; &nbsp; F(x) = ${INT(0, 'x')} ${F('t²', 9)}dt = ${F('x³', 27)} nếu 0 &lt; x ≤ 3; &nbsp; F(x) = 1 nếu x &gt; 3.</p>` },
    { q: 'BNN X có hàm phân phối F(x) = 0 nếu x ≤ 0; F(x) = x²/4 nếu 0 &lt; x ≤ 2; F(x) = 1 nếu x &gt; 2. Tìm hàm mật độ f(x) và tính P(0.5 &lt; X &lt; 1).',
      a: `<p class="m">f(x) = F′(x) = x/2 với x ∈ (0, 2], f(x) = 0 ở ngoài khoảng đó.</p>
          <p class="m">P(0.5 &lt; X &lt; 1) = F(1) − F(0.5) = 0.25 − 0.0625 = <b>0.1875</b>.</p>` },
    { q: 'Gieo hai con xúc xắc. Gọi X là số con xúc xắc ra mặt 6. Lập bảng phân phối của X.',
      a: `<p>Mỗi xúc xắc ra mặt 6 với xác suất 1/6, độc lập ⇒ Bernoulli n = 2, p = 1/6.</p>
          <p class="m">P(X=0) = (5/6)² = 25/36; &nbsp; P(X=1) = 2·(1/6)(5/6) = 10/36; &nbsp; P(X=2) = 1/36.</p>
          ${distTable([0, 1, 2], ['25/36', '10/36', '1/36'])}` },
  ],
},
{
  id: 'c2-2', ch: 2, num: '2', title: 'Tham số đặc trưng của biến ngẫu nhiên',
  subs: ['2.1 Mode', '2.2 Kỳ vọng', '2.3 Phương sai và độ lệch chuẩn'],
  sims: ['discreteRV'],
  theory: `
  <h3>2.1 Mode</h3>
  <p><b>Mod(X)</b> là giá trị của X có khả năng xảy ra lớn nhất: với BNN rời rạc là giá trị xᵢ có pᵢ lớn nhất; với BNN liên tục là điểm mà hàm mật độ f(x) đạt cực đại.</p>

  <h3>2.2 Kỳ vọng</h3>
  <div class="formula">Rời rạc: E(X) = Σ xᵢpᵢ &nbsp;&nbsp;&nbsp;&nbsp; Liên tục: E(X) = ${INT('−∞', '+∞')} x f(x)dx</div>
  <p>Kỳ vọng là <b>giá trị trung bình</b> (theo xác suất) của BNN. Với hàm φ: E[φ(X)] = Σφ(xᵢ)pᵢ hoặc ∫φ(x)f(x)dx.</p>
  <ul>
    <li>E(C) = C; &nbsp; E(CX) = C·E(X); &nbsp; E(X + Y) = E(X) + E(Y).</li>
    <li>X, Y độc lập ⇒ E(XY) = E(X)·E(Y).</li>
  </ul>

  <h3>2.3 Phương sai và độ lệch chuẩn</h3>
  <div class="formula">V(X) = E[(X − E(X))²] = E(X²) − [E(X)]² &nbsp;&nbsp;&nbsp;&nbsp; σ(X) = ${SQRT('V(X)')}</div>
  <p>Phương sai đo <b>mức độ phân tán</b> của các giá trị của X quanh kỳ vọng. Độ lệch chuẩn σ có cùng đơn vị với X.</p>
  <ul>
    <li>V(C) = 0; &nbsp; V(CX) = C²V(X); &nbsp; V(X + C) = V(X).</li>
    <li>X, Y độc lập ⇒ V(X ± Y) = V(X) + V(Y).</li>
  </ul>
  <div class="note">Nhập bảng phân phối bất kỳ vào mô phỏng bên dưới để tự động tính E(X), V(X), σ(X), Mod(X) và kiểm tra lời giải.</div>`,
  ex: [
    { q: 'BNN X có bảng phân phối:' + distTable([1, 2, 3, 4], [0.1, 0.3, 0.4, 0.2]) + 'Tính E(X), V(X), σ(X), Mod(X).',
      a: `<p class="m">E(X) = 1·0.1 + 2·0.3 + 3·0.4 + 4·0.2 = <b>2.7</b>.</p>
          <p class="m">E(X²) = 1·0.1 + 4·0.3 + 9·0.4 + 16·0.2 = 8.1.</p>
          <p class="m">V(X) = 8.1 − 2.7² = 8.1 − 7.29 = <b>0.81</b>; &nbsp; σ(X) = <b>0.9</b>; &nbsp; Mod(X) = <b>3</b> (xác suất lớn nhất 0.4).</p>` },
    { q: 'Với X ở bài 1, tính E(2X + 3) và V(2X + 3).',
      a: `<p class="m">E(2X + 3) = 2E(X) + 3 = 2·2.7 + 3 = <b>8.4</b>.</p><p class="m">V(2X + 3) = 2²V(X) = 4·0.81 = <b>3.24</b>.</p>` },
    { q: 'BNN X có hàm mật độ f(x) = x²/9 trên [0, 3] (bằng 0 ở ngoài). Tính E(X), V(X) và Mod(X).',
      a: `<p class="m">E(X) = ${INT(0, 3)} x·${F('x²', 9)}dx = ${F(1, 9)}·${F(81, 4)} = <b>2.25</b>.</p>
          <p class="m">E(X²) = ${INT(0, 3)} ${F('x⁴', 9)}dx = ${F(1, 9)}·${F(243, 5)} = 5.4.</p>
          <p class="m">V(X) = 5.4 − 2.25² = 5.4 − 5.0625 = <b>0.3375</b>.</p>
          <p>f(x) đồng biến trên [0, 3] nên đạt cực đại tại x = 3 ⇒ <b>Mod(X) = 3</b>.</p>` },
    { q: 'Một trò chơi: gieo một con xúc xắc, nếu ra mặt 6 được 50 nghìn đồng, ra mặt 5 được 20 nghìn đồng, các mặt còn lại mất 10 nghìn đồng. Người chơi có nên tham gia không (xét về trung bình)?',
      a: `<p>Gọi X (nghìn đồng) là số tiền nhận được:</p>${distTable([50, 20, -10], ['1/6', '1/6', '4/6'])}
          <p class="m">E(X) = 50·${F(1, 6)} + 20·${F(1, 6)} − 10·${F(4, 6)} = ${F(30, 6)} = <b>5</b> nghìn đồng.</p>
          <p>Trung bình mỗi lần chơi người chơi lời 5 nghìn đồng ⇒ trò chơi có lợi cho người chơi.</p>` },
    { q: 'Một xạ thủ có 3 viên đạn, bắn lần lượt cho đến khi trúng hoặc hết đạn, xác suất trúng mỗi phát là 0.8. Gọi X là số viên đạn đã bắn. Lập bảng phân phối và tính E(X), V(X).',
      a: `<p class="m">P(X=1) = 0.8; &nbsp; P(X=2) = 0.2·0.8 = 0.16; &nbsp; P(X=3) = 0.2² = 0.04 (trượt 2 phát đầu thì bắn phát 3 dù trúng hay trượt).</p>
          ${distTable([1, 2, 3], [0.8, 0.16, 0.04])}
          <p class="m">E(X) = 0.8 + 0.32 + 0.12 = <b>1.24</b>; &nbsp; E(X²) = 0.8 + 0.64 + 0.36 = 1.8; &nbsp; V(X) = 1.8 − 1.24² = <b>0.2624</b>.</p>` },
  ],
},
{
  id: 'c2-3', ch: 2, num: '3', title: 'Luật số lớn',
  subs: ['3.1 Hội tụ của dãy biến ngẫu nhiên', '3.2 Bất đẳng thức Chebyshev và luật số lớn'],
  sims: ['lln'],
  theory: `
  <h3>3.1 Khái niệm hội tụ của dãy biến ngẫu nhiên</h3>
  <p>Dãy BNN X₁, X₂, … <b>hội tụ theo xác suất</b> về X (ký hiệu Xₙ →<sup>P</sup> X) nếu với mọi ε &gt; 0:</p>
  <div class="formula">lim<sub>n→∞</sub> P(|Xₙ − X| &lt; ε) = 1</div>
  <p>Dãy Xₙ <b>hội tụ theo phân phối</b> về X nếu Fₙ(x) → F(x) tại mọi điểm liên tục của F.</p>

  <h3>3.2 Bất đẳng thức Chebyshev và luật số lớn</h3>
  <p><b>Bất đẳng thức Chebyshev.</b> Nếu X có kỳ vọng và phương sai hữu hạn thì với mọi ε &gt; 0:</p>
  <div class="formula">P(|X − E(X)| &lt; ε) ≥ 1 − ${F('V(X)', 'ε²')} &nbsp;&nbsp; ⇔ &nbsp;&nbsp; P(|X − E(X)| ≥ ε) ≤ ${F('V(X)', 'ε²')}</div>
  <p><b>Định lý Chebyshev (luật số lớn).</b> Nếu X₁, …, Xₙ độc lập, có cùng kỳ vọng μ và phương sai bị chặn V(Xᵢ) ≤ C, thì</p>
  <div class="formula">X̄ₙ = ${F('X₁ + X₂ + … + Xₙ', 'n')} →<sup>P</sup> μ, &nbsp; cụ thể: P(|X̄ₙ − μ| &lt; ε) ≥ 1 − ${F('σ²', 'nε²')} → 1</div>
  <p><b>Định lý Bernoulli.</b> Tần suất fₙ = m/n của biến cố A trong n phép thử độc lập hội tụ theo xác suất về p = P(A).</p>
  <div class="note"><b>Ý nghĩa:</b> Luật số lớn là cơ sở cho định nghĩa thống kê của xác suất và cho việc dùng trung bình mẫu để ước lượng trung bình tổng thể trong thống kê.</div>`,
  ex: [
    { q: 'BNN X có E(X) = 10, V(X) = 4. Dùng bất đẳng thức Chebyshev đánh giá P(6 &lt; X &lt; 14).',
      a: `<p class="m">P(6 &lt; X &lt; 14) = P(|X − 10| &lt; 4) ≥ 1 − ${F(4, '4²')} = 1 − 0.25 = <b>0.75</b>.</p>` },
    { q: 'Tung một đồng xu cân đối 1000 lần, gọi X là số lần sấp. Đánh giá xác suất P(400 &lt; X &lt; 600).',
      a: `<p>X ~ B(1000; 0.5): E(X) = 500, V(X) = 1000·0.5·0.5 = 250.</p>
          <p class="m">P(400 &lt; X &lt; 600) = P(|X − 500| &lt; 100) ≥ 1 − ${F(250, '100²')} = 1 − 0.025 = <b>0.975</b>.</p>` },
    { q: 'Đo một đại lượng nhiều lần độc lập, sai số mỗi lần đo có độ lệch chuẩn σ = 2. Cần đo bao nhiêu lần để với xác suất không nhỏ hơn 0.95, trung bình cộng các kết quả đo sai lệch so với giá trị thật không quá 0.5?',
      a: `<p>Theo Chebyshev cho X̄ₙ: P(|X̄ₙ − a| &lt; 0.5) ≥ 1 − ${F('σ²', 'n · 0.5²')} = 1 − ${F(16, 'n')}.</p>
          <p class="m">Cần 1 − 16/n ≥ 0.95 ⇔ 16/n ≤ 0.05 ⇔ n ≥ 320. &nbsp; Vậy cần đo ít nhất <b>320</b> lần.</p>` },
    { q: 'Dùng mô phỏng: chọn "Gieo xúc xắc", ε = 0.1, chạy kiểm chứng với n = 100 và n = 1000. So sánh tần suất thực nghiệm với cận dưới Chebyshev và nhận xét.',
      a: `<p>Với n = 100: cận Chebyshev 1 − (35/12)/(100·0.01) ≈ −1.92 → 0 (không cho thông tin), tần suất thực nghiệm khoảng 0.44.</p>
          <p>Với n = 1000: cận ≈ 1 − 0.2917 = 0.708, tần suất thực nghiệm khoảng 0.94.</p>
          <p>Nhận xét: khi n tăng, xác suất |X̄ₙ − μ| &lt; ε tiến về 1 (luật số lớn). Bất đẳng thức Chebyshev luôn đúng nhưng cho cận khá "thô" vì nó áp dụng cho mọi phân phối.</p>` },
  ],
},
{
  id: 'c2-4', ch: 2, num: '4', title: 'Biến ngẫu nhiên liên tục thông dụng',
  subs: ['4.1 Phân phối đều', '4.2 Phân phối mũ', '4.3 Phân phối chuẩn', '4.4 Phân phối Khi bình phương', '4.5 Phân phối Student', '4.6 Phân phối Fisher'],
  sims: ['contDist'],
  theory: `
  <h3>4.1 Phân phối đều X ~ U(a, b)</h3>
  <div class="formula">f(x) = ${F(1, 'b − a')} (a ≤ x ≤ b); &nbsp; F(x) = ${F('x − a', 'b − a')}; &nbsp; E(X) = ${F('a + b', 2)}; &nbsp; V(X) = ${F('(b − a)²', 12)}</div>

  <h3>4.2 Phân phối mũ X ~ E(λ), λ &gt; 0</h3>
  <div class="formula">f(x) = λe<sup>−λx</sup> (x ≥ 0); &nbsp; F(x) = 1 − e<sup>−λx</sup>; &nbsp; E(X) = ${F(1, 'λ')}; &nbsp; V(X) = ${F(1, 'λ²')}</div>
  <p>Thường dùng mô tả thời gian chờ, tuổi thọ thiết bị. Tính chất <b>không nhớ</b>: P(X &gt; s + t | X &gt; s) = P(X &gt; t).</p>

  <h3>4.3 Phân phối chuẩn X ~ N(μ, σ²)</h3>
  <div class="formula">f(x) = ${F(1, 'σ' + SQRT('2π'))} e<sup>−${F('(x − μ)²', '2σ²')}</sup>; &nbsp; E(X) = μ; &nbsp; V(X) = σ²</div>
  <p>Chuẩn hóa: Z = (X − μ)/σ ~ N(0, 1) với hàm phân phối Φ(z) (tra bảng). Khi đó</p>
  <div class="formula">P(a &lt; X &lt; b) = Φ(${F('b − μ', 'σ')}) − Φ(${F('a − μ', 'σ')}), &nbsp; Φ(−z) = 1 − Φ(z)</div>
  <p class="muted">(Một số giáo trình dùng hàm Laplace φ₀(z) = Φ(z) − 0.5, khi đó P(a &lt; X &lt; b) = φ₀(…) − φ₀(…).)</p>
  <p><b>Quy tắc 3σ:</b> P(|X − μ| &lt; σ) ≈ 0.6827; &nbsp; P(|X − μ| &lt; 2σ) ≈ 0.9545; &nbsp; P(|X − μ| &lt; 3σ) ≈ 0.9973.</p>

  <h3>4.4 Phân phối Khi bình phương χ²(n)</h3>
  <p>Nếu Z₁, …, Zₙ độc lập cùng phân phối N(0, 1) thì χ² = Z₁² + … + Zₙ² ~ χ²(n) (n bậc tự do). E = n, V = 2n.
  Giá trị tới hạn χ²<sub>α</sub>(n) thỏa P(χ² &gt; χ²<sub>α</sub>(n)) = α.</p>

  <h3>4.5 Phân phối Student T(n)</h3>
  <p>T = Z / ${SQRT('V/n')} với Z ~ N(0, 1), V ~ χ²(n) độc lập. Đồ thị đối xứng qua 0, "đuôi dày" hơn chuẩn; E(T) = 0 (n &gt; 1), V(T) = n/(n − 2) (n &gt; 2). Khi n &gt; 30, T(n) ≈ N(0, 1). Giá trị tới hạn t<sub>α</sub>(n): P(T &gt; t<sub>α</sub>(n)) = α.</p>

  <h3>4.6 Phân phối Fisher F(n₁, n₂)</h3>
  <p>F = (U/n₁)/(V/n₂) với U ~ χ²(n₁), V ~ χ²(n₂) độc lập. E(F) = n₂/(n₂ − 2) (n₂ &gt; 2). Tính chất: F<sub>1−α</sub>(n₁, n₂) = 1 / F<sub>α</sub>(n₂, n₁).</p>
  <div class="note">Trong mô phỏng: nhập α để máy tính <b>giá trị tới hạn</b> x<sub>α</sub> (thay cho tra bảng χ², Student, Fisher), nhập x₁, x₂ để tính xác suất P(x₁ &lt; X &lt; x₂) — chính là phần diện tích được tô màu.</div>`,
  ex: [
    { q: 'Xe buýt cứ 10 phút có một chuyến. Một hành khách đến trạm vào thời điểm ngẫu nhiên. Gọi X là thời gian chờ (phút), X ~ U(0, 10). Tính xác suất phải chờ quá 3 phút, E(X) và V(X).',
      a: `<p class="m">P(X &gt; 3) = ${F('10 − 3', 10)} = <b>0.7</b>; &nbsp; E(X) = 10/2 = <b>5</b> phút; &nbsp; V(X) = 10²/12 ≈ <b>8.33</b>.</p>` },
    { q: 'Tuổi thọ (giờ) của một loại thiết bị có phân phối mũ với tuổi thọ trung bình 1000 giờ. Tính xác suất thiết bị hoạt động được hơn 1500 giờ. Biết thiết bị đã hoạt động 500 giờ, tính xác suất nó hoạt động thêm ít nhất 1500 giờ nữa.',
      a: `<p>E(X) = 1/λ = 1000 ⇒ λ = 0.001.</p>
          <p class="m">P(X &gt; 1500) = e<sup>−0.001·1500</sup> = e<sup>−1.5</sup> ≈ <b>0.2231</b>.</p>
          <p>Do tính không nhớ: P(X &gt; 2000 | X &gt; 500) = P(X &gt; 1500) ≈ <b>0.2231</b>.</p>` },
    { q: 'Chiều cao X (cm) của nam thanh niên có phân phối chuẩn N(165; 6²). Tính tỷ lệ nam thanh niên có chiều cao từ 160 cm đến 175 cm.',
      a: `<p class="m">P(160 &lt; X &lt; 175) = Φ(${F('175 − 165', 6)}) − Φ(${F('160 − 165', 6)}) = Φ(1.67) − Φ(−0.83)</p>
          <p class="m">= Φ(1.67) − [1 − Φ(0.83)] = 0.9525 − (1 − 0.7967) ≈ <b>0.749</b> (≈ 74.9%).</p>
          <p>Mô phỏng mặc định của phân phối chuẩn đang đặt đúng các thông số của bài này.</p>` },
    { q: 'Điểm thi X của sinh viên có phân phối N(6.5; 1.5²). Tính tỷ lệ sinh viên đạt từ 8 điểm trở lên, và tìm mức điểm t sao cho 95% sinh viên có điểm thấp hơn t.',
      a: `<p class="m">P(X ≥ 8) = 1 − Φ(${F('8 − 6.5', '1.5')}) = 1 − Φ(1) = 1 − 0.8413 = <b>0.1587</b>.</p>
          <p class="m">P(X &lt; t) = 0.95 ⇔ ${F('t − 6.5', '1.5')} = 1.645 ⇔ t = 6.5 + 1.645·1.5 ≈ <b>8.97</b>.</p>` },
    { q: 'a) X ~ χ²(8), tính E(X), V(X). b) Tra (hoặc dùng mô phỏng) giá trị χ²<sub>0.05</sub>(10) và t<sub>0.025</sub>(15). c) Biết F<sub>0.05</sub>(10, 5) = 4.74, tính F<sub>0.95</sub>(5, 10).',
      a: `<p>a) E(X) = n = <b>8</b>, V(X) = 2n = <b>16</b>.</p>
          <p>b) χ²<sub>0.05</sub>(10) ≈ <b>18.307</b>; &nbsp; t<sub>0.025</sub>(15) ≈ <b>2.131</b> (chọn phân phối tương ứng, nhập α để kiểm tra).</p>
          <p class="m">c) F<sub>0.95</sub>(5, 10) = 1 / F<sub>0.05</sub>(10, 5) = 1 / 4.74 ≈ <b>0.211</b>.</p>` },
    { q: 'Thời gian X (phút) để một công nhân hoàn thành một sản phẩm có phân phối N(30; 4²). Tính xác suất công nhân hoàn thành trong khoảng 25 đến 35 phút. Theo quy tắc 3σ, thời gian hoàn thành gần như chắc chắn nằm trong khoảng nào?',
      a: `<p class="m">P(25 &lt; X &lt; 35) = Φ(1.25) − Φ(−1.25) = 2Φ(1.25) − 1 = 2·0.8944 − 1 ≈ <b>0.7887</b>.</p>
          <p class="m">Quy tắc 3σ: (μ − 3σ; μ + 3σ) = <b>(18; 42)</b> phút với xác suất ≈ 0.9973.</p>` },
  ],
},
{
  id: 'c2-5', ch: 2, num: '5', title: 'Biến ngẫu nhiên rời rạc thông dụng',
  subs: ['5.1 Phân phối nhị thức', '5.2 Phân phối Poisson', '5.3 Phân phối siêu bội'],
  sims: ['discDist'],
  theory: `
  <h3>5.1 Phân phối nhị thức X ~ B(n, p)</h3>
  <p>X là số lần xuất hiện biến cố A trong n phép thử Bernoulli độc lập (P(A) = p).</p>
  <div class="formula">P(X = k) = ${Cn('n', 'k')} p<sup>k</sup> q<sup>n−k</sup> (k = 0, …, n); &nbsp; E(X) = np; &nbsp; V(X) = npq; &nbsp; np − q ≤ Mod(X) ≤ np + p</div>

  <h3>5.2 Phân phối Poisson X ~ P(λ)</h3>
  <div class="formula">P(X = k) = ${F('e<sup>−λ</sup> λ<sup>k</sup>', 'k!')} (k = 0, 1, 2, …); &nbsp; E(X) = V(X) = λ; &nbsp; λ − 1 ≤ Mod(X) ≤ λ</div>
  <p>Mô tả số lần xảy ra một sự kiện hiếm trong một khoảng thời gian/không gian (số cuộc gọi, số lỗi in trên một trang…).
  <b>Xấp xỉ:</b> nếu X ~ B(n, p) với n lớn, p nhỏ thì X ≈ P(λ) với λ = np.</p>

  <h3>5.3 Phân phối siêu bội X ~ H(N, M, n)</h3>
  <p>Một tập có N phần tử, trong đó M phần tử loại A. Lấy ngẫu nhiên <b>không hoàn lại</b> n phần tử; X là số phần tử loại A lấy được.</p>
  <div class="formula">P(X = k) = ${F(Cn('M', 'k') + ' · ' + Cn('N−M', 'n−k'), Cn('N', 'n'))}; &nbsp; E(X) = np; &nbsp; V(X) = npq${F('N − n', 'N − 1')}, &nbsp; p = ${F('M', 'N')}</div>
  <p>Khi N rất lớn so với n, phân phối siêu bội xấp xỉ phân phối nhị thức B(n, M/N).</p>
  <div class="note">Trong mô phỏng, đánh dấu ô "So sánh với xấp xỉ" để thấy B(n, p) ≈ P(np) khi n lớn, p nhỏ; và H(N, M, n) ≈ B(n, M/N) khi N lớn.</div>`,
  ex: [
    { q: 'Tỷ lệ phế phẩm của một lô hàng là 5%. Lấy ngẫu nhiên 20 sản phẩm (có hoàn lại). Gọi X là số phế phẩm. Tính P(X = 1), P(X ≤ 1), E(X), V(X).',
      a: `<p>X ~ B(20; 0.05).</p>
          <p class="m">P(X = 1) = ${Cn(20, 1)}·0.05·0.95¹⁹ ≈ <b>0.3774</b>; &nbsp; P(X = 0) = 0.95²⁰ ≈ 0.3585.</p>
          <p class="m">P(X ≤ 1) ≈ 0.3585 + 0.3774 = <b>0.7358</b>; &nbsp; E(X) = np = <b>1</b>; &nbsp; V(X) = npq = <b>0.95</b>.</p>` },
    { q: 'Một tổng đài nhận trung bình 3 cuộc gọi mỗi phút (phân phối Poisson). Tính xác suất trong một phút: a) không có cuộc gọi nào; b) có ít nhất 2 cuộc gọi.',
      a: `<p>X ~ P(3).</p><p class="m">a) P(X = 0) = e<sup>−3</sup> ≈ <b>0.0498</b>.</p>
          <p class="m">b) P(X ≥ 2) = 1 − P(X = 0) − P(X = 1) = 1 − e<sup>−3</sup>(1 + 3) ≈ 1 − 0.1991 = <b>0.8009</b>.</p>` },
    { q: 'Một lô có 1000 sản phẩm, xác suất mỗi sản phẩm bị lỗi là 0.002 (độc lập). Dùng xấp xỉ Poisson tính xác suất lô có đúng 3 sản phẩm lỗi.',
      a: `<p>X ~ B(1000; 0.002), n lớn, p nhỏ ⇒ X ≈ P(λ) với λ = np = 2.</p>
          <p class="m">P(X = 3) ≈ ${F('e<sup>−2</sup>·2³', '3!')} = 0.1353 · ${F(8, 6)} ≈ <b>0.1804</b>.</p>` },
    { q: 'Một lô hàng có 20 sản phẩm trong đó có 5 phế phẩm. Lấy ngẫu nhiên không hoàn lại 4 sản phẩm. Gọi X là số phế phẩm lấy được. Tính P(X = 1), P(X = 0), E(X), V(X).',
      a: `<p>X ~ H(20, 5, 4).</p>
          <p class="m">P(X = 1) = ${F(Cn(5, 1) + '·' + Cn(15, 3), Cn(20, 4))} = ${F('5 · 455', 4845)} ≈ <b>0.4696</b>; &nbsp; P(X = 0) = ${F(Cn(15, 4), Cn(20, 4))} = ${F(1365, 4845)} ≈ <b>0.2817</b>.</p>
          <p class="m">p = 5/20 = 0.25: E(X) = 4·0.25 = <b>1</b>; &nbsp; V(X) = 4·0.25·0.75·${F(16, 19)} ≈ <b>0.6316</b>.</p>` },
    { q: 'Trung bình mỗi trang sách có 0.5 lỗi in (phân phối Poisson). Tính xác suất một trang có ít nhất 1 lỗi. Cuốn sách có 200 trang, trung bình có bao nhiêu trang bị lỗi?',
      a: `<p class="m">P(X ≥ 1) = 1 − e<sup>−0.5</sup> ≈ 1 − 0.6065 = <b>0.3935</b>.</p>
          <p>Số trang có lỗi Y ~ B(200; 0.3935) ⇒ E(Y) = 200 · 0.3935 ≈ <b>78.7</b> trang.</p>` },
  ],
},
{
  id: 'c2-bt', ch: 2, title: 'Bài tập chương 2', bt: true,
  ex: [
    { q: 'Cho BNN X có bảng phân phối:' + distTable([-1, 0, 1, 2], ['0.2', '0.1', 'a', '0.3']) + 'Tìm a, E(X), V(X) và P(X &lt; 1).',
      a: `<p class="m">0.2 + 0.1 + a + 0.3 = 1 ⇒ <b>a = 0.4</b>.</p>
          <p class="m">E(X) = −0.2 + 0 + 0.4 + 0.6 = <b>0.8</b>; &nbsp; E(X²) = 0.2 + 0 + 0.4 + 1.2 = 1.8; &nbsp; V(X) = 1.8 − 0.64 = <b>1.16</b>.</p>
          <p class="m">P(X &lt; 1) = P(X = −1) + P(X = 0) = <b>0.3</b>.</p>` },
    { q: 'BNN X có hàm mật độ f(x) = 2x trên [0, 1] (bằng 0 ở ngoài). Tính E(X), V(X), P(X &gt; 0.5) và trung vị m (F(m) = 0.5).',
      a: `<p class="m">E(X) = ${INT(0, 1)} 2x²dx = <b>2/3</b>; &nbsp; E(X²) = ${INT(0, 1)} 2x³dx = 1/2; &nbsp; V(X) = 1/2 − 4/9 = <b>1/18 ≈ 0.0556</b>.</p>
          <p class="m">F(x) = x² trên [0, 1] ⇒ P(X &gt; 0.5) = 1 − 0.25 = <b>0.75</b>; &nbsp; m² = 0.5 ⇒ m = <b>≈ 0.7071</b>.</p>` },
    { q: 'Thời gian X (phút) hoàn thành một bài kiểm tra có phân phối N(30; 4²). Tìm thời điểm t sao cho 95% thí sinh hoàn thành trước thời điểm đó.',
      a: `<p class="m">P(X &lt; t) = Φ(${F('t − 30', 4)}) = 0.95 ⇒ ${F('t − 30', 4)} = 1.645 ⇒ t = 30 + 1.645·4 ≈ <b>36.58</b> phút.</p>` },
    { q: 'Tuổi thọ X (năm) của một linh kiện có phân phối mũ với λ = 0.5. Tính xác suất linh kiện hỏng trong 2 năm đầu. Biết linh kiện đã dùng được 1 năm, tính xác suất nó dùng được thêm hơn 2 năm nữa.',
      a: `<p class="m">P(X &lt; 2) = 1 − e<sup>−1</sup> ≈ <b>0.6321</b>.</p>
          <p class="m">P(X &gt; 3 | X &gt; 1) = ${F('e<sup>−1.5</sup>', 'e<sup>−0.5</sup>')} = e<sup>−1</sup> ≈ <b>0.3679</b> (= P(X &gt; 2), tính không nhớ).</p>` },
    { q: 'Một máy sản xuất sản phẩm với tỷ lệ chính phẩm 90%. Lấy ngẫu nhiên 10 sản phẩm. a) Tính xác suất có ít nhất 9 chính phẩm. b) Tìm số chính phẩm tin chắc nhất và kỳ vọng, phương sai của số chính phẩm.',
      a: `<p>X ~ B(10; 0.9).</p>
          <p class="m">a) P(X ≥ 9) = ${Cn(10, 9)}·0.9⁹·0.1 + 0.9¹⁰ ≈ 0.3874 + 0.3487 = <b>0.7361</b>.</p>
          <p class="m">b) np − q = 8.9 ≤ Mod ≤ np + p = 9.9 ⇒ <b>Mod = 9</b>; &nbsp; E(X) = <b>9</b>; &nbsp; V(X) = 10·0.9·0.1 = <b>0.9</b>.</p>` },
    { q: 'Trong một hộp có 10 bóng đèn, trong đó có 3 bóng hỏng. Lấy ngẫu nhiên 3 bóng. Gọi X là số bóng hỏng lấy được. Lập bảng phân phối, tính E(X) và V(X).',
      a: `<p>X ~ H(10, 3, 3), ${Cn(10, 3)} = 120.</p>
          <p class="m">P(X=0) = ${Cn(7, 3)}/120 = 35/120; &nbsp; P(X=1) = ${Cn(3, 1)}${Cn(7, 2)}/120 = 63/120; &nbsp; P(X=2) = ${Cn(3, 2)}${Cn(7, 1)}/120 = 21/120; &nbsp; P(X=3) = 1/120.</p>
          ${distTable([0, 1, 2, 3], ['35/120', '63/120', '21/120', '1/120'])}
          <p class="m">E(X) = 3·0.3 = <b>0.9</b>; &nbsp; V(X) = 3·0.3·0.7·${F(7, 9)} = <b>0.49</b>.</p>` },
  ],
},
];

/* Lời thoại của kiến linh vật cho từng bài */
const ANT_TIPS = {
  'c1-1': ['Có quan tâm <b>thứ tự</b> không? Có → chỉnh hợp, không → tổ hợp!', 'Làm theo <b>từng bước liên tiếp</b> → nhân; chia <b>trường hợp</b> → cộng.', 'Thử đổi n, k trong máy tính bên dưới và xem kiến xếp hàng nhé 🐜'],
  'c1-2': ['A + B: <b>ít nhất một</b> xảy ra. AB: <b>cả hai</b> cùng xảy ra.', 'Đối lập thì xung khắc, nhưng xung khắc <b>chưa chắc</b> đối lập!', 'De Morgan: phủ định của tổng là tích các phủ định.'],
  'c1-3': ['P(A) = số kết quả thuận lợi / số kết quả đồng khả năng.', 'Tung càng nhiều lần, tần suất càng gần xác suất — thử bấm +10000!', 'Xác suất hình học = tỉ số độ đo (độ dài, diện tích…).'],
  'c1-4': ['Gặp "ít nhất một" → nghĩ ngay tới biến cố đối lập: 1 − P(không có cái nào).', 'Biết kết quả, hỏi nguyên nhân → dùng công thức <b>Bayes</b>!', 'Bernoulli: n phép thử độc lập, cùng xác suất p.'],
  'c1-bt': ['Đào hết đáp án chương 1 nào! Tự giải trước rồi mới bấm "Xem đáp án" nhé.', 'Nhớ kiểm tra: các giả thiết đã lập thành nhóm đầy đủ chưa?'],
  'c2-1': ['Rời rạc → bảng phân phối. Liên tục → hàm mật độ f(x).', 'F(x) = P(X &lt; x): luôn không giảm, từ 0 lên 1.', 'Với BNN liên tục: P(X = a) = 0!'],
  'c2-2': ['E(X) là "trọng tâm" của phân phối.', 'V(X) = E(X²) − [E(X)]² — tính E(X²) trước cho nhanh.', 'V(aX + b) = a²V(X): hằng số b không làm thay đổi độ phân tán.'],
  'c2-3': ['Trung bình của nhiều lần thử sẽ tiến về μ — đó là luật số lớn!', 'Chebyshev đúng với <b>mọi</b> phân phối nên cận khá "thô".'],
  'c2-4': ['Chuẩn hóa Z = (X − μ)/σ rồi tra bảng Φ.', 'Quy tắc 3σ: gần như chắc chắn X nằm trong (μ − 3σ; μ + 3σ).', 'Nhập α để kiến tính giá trị tới hạn thay cho tra bảng 📖'],
  'c2-5': ['n lớn, p nhỏ → xấp xỉ Poisson với λ = np.', 'Lấy <b>không hoàn lại</b> → siêu bội; có hoàn lại → nhị thức.', 'Poisson đặc biệt: E(X) = V(X) = λ.'],
  'c2-bt': ['Thử thách chương 2! Đào được bao nhiêu đáp án rồi?', 'Đọc kỹ đề: rời rạc hay liên tục, có hoàn lại hay không?'],
};
const ANT_SYMBOLS = {
  1: ['n!', 'C', 'A', 'P(A)', 'Ω', '∅', '?', '🎲'],
  2: ['E(X)', 'σ', 'V(X)', 'f(x)', 'μ', 'λ', 'χ²', 'Φ'],
};
