# FPT DCX · Kế hoạch triển khai CES

Bàn giao ngày 18/12/2026 · Driver Experience · Automotive / Las Vegas · Bản thử nghiệm cục bộ

**Mốc tiếp tục:** Bản tour 180 giây và máy chủ booth đã chạy trên laptop. Việc đầu tiên sau khi di chuyển là chạy lại bản đã build, kiểm tra màn hình và thử ghép một điện thoại thật trên mạng được phép. Chưa phát hành công khai. Ngân sách phát sinh được duyệt hiện tại là 0 đồng.

### Solution Explorer · P0.5 và P1

Mở [trang chủ](http://127.0.0.1:4101/) và chọn [Explore 10 solutions](http://127.0.0.1:4101/?solutions=all) để xem danh mục. Thanh trên cùng có Solutions, Connected Booth và Full journey. Dưới nút mở tour có AI Agent Journey, Business View, AI readiness và Journey map. Business View mở lead mẫu TD-101. Trong danh mục, chọn Sales Cloud, Marketing Cloud, Agentforce Marketing 1:1 hoặc ChatGPT Apps rồi chọn Business View để xem tình huống tương ứng. Trong tour http://127.0.0.1:4101/ces có thể xem giải pháp theo từng cảnh. Mở ON.Optima ngay dưới tiêu đề hoặc vào http://127.0.0.1:4101/?solutions=optima. Trong lúc xem, tour dừng. Đóng bảng để tiếp tục tại chỗ, chọn Play nếu muốn chạy lại tự động. Tại Platforms, chọn bộ lọc để xem các giải pháp liên quan.

Trong Try it của ON.Optima, chọn câu hỏi gia đình, bấm Publish demo FAQ rồi Use published FAQ in my search. Đổi Family sang Commuter. Thương hiệu chỉ xuất hiện trong các chủ đề đã có FAQ ở ví dụ này. Quy tắc mô phỏng không dự báo thứ hạng thật.

10 hồ sơ gồm ON.Optima, ON.X, ON.Match, ON.Browser, ON.E, Sales Cloud, Marketing Cloud, Agentforce Marketing 1:1, ChatGPT Apps cho Service và Adobe Experience Manager. How it works gộp quy trình và sơ đồ kiến trúc tham chiếu. FPT services mô tả phạm vi đề xuất. Demo nhỏ trong Explorer độc lập với bản ghi CRM của hành trình.

Save từng giải pháp. Take away cho in PDF hoặc chia sẻ đường dẫn chỉ chứa mã giải pháp. Khi không có mục nào được lưu, nút chia sẻ áp dụng cho giải pháp đang xem. QR chỉ hiện khi địa chỉ không phải loopback. Thiết bị nhận phải truy cập được cùng host. Reset và chế độ chờ xóa bộ sưu tập tạm trên máy demo. Không dùng localhost làm URL để khách mang về sau sự kiện.

Bản main.5c5d2799.js đã qua build, 8 test frontend và 4 test máy chủ. Chrome đã kiểm tra các đường dẫn từ trang chủ và 4 lối tắt vào Business View. Bản này cũng đã qua 10 lượt Auto Play tăng tốc. Chrome kiểm tra 10 hồ sơ ở 375 và 1366 px, bảo toàn cảnh và đọc lại nội dung PDF. Còn thiếu thử trên mạng tại sự kiện, xác minh quyền và video sản phẩm thật.

CES-ASSETS.csv là danh sách 49 ảnh và biểu tượng có SHA-256. 42 hình khớp mã trong repo gốc. Ghi nhận nguồn không đồng nghĩa đã được phép xuất bản. Cần xác nhận quyền và kiểm duyệt riêng logo, hình minh họa, claims, nội dung đối tác, font và video trước khi đưa lên public.

Mã nguồn chính gồm src/data/solutions.js, src/components/showcase/SolutionExplorer.jsx, SolutionLab.jsx và solutions.css. Chỉ khi có clip được duyệt mới thêm tệp vào public và đăng ký trong media. Khi chưa có video, tab Video tự ẩn. Xem quy trình trong frontend/CES-RUNBOOK.md.

### Cập nhật P0 · Bản thử kết nối hai chiều

Chạy từ frontend bằng npm.cmd run booth. Cổng mặc định là 4101. Mở trang chủ http://127.0.0.1:4101/ rồi chọn Connected Booth để ghép thiết bị. Sau khi đổi mã máy chủ, khởi động lại tiến trình Node và tải lại tab. Không chạy máy chủ cũ với giao diện mới.

Tour độc lập · Nhấn Show me bên AI Orb để bật spotlight bám theo nút tương tác. Nhấn Esc hoặc dấu × để tắt. Ở Advisor, thử mức 311 mi với 40.000 USD. Điều chỉnh bộ lọc để sang Build khi chưa có lựa chọn hợp lệ.

Booth · Start booth session → Open visitor view → Join display. Khách chọn E7, màu xe, lịch, Complete test drive, Too expensive, Ask Sales for a quote. Trước khi sang bước dịch vụ, presenter chọn Compare prices hoặc Review financing rồi Send to visitor. Sau khi khách gửi khiếu nại, chọn Check invoice hoặc Arrange callback. Mỗi vai trò có một lượt gửi mẫu, chỉ tới đúng khách. Chỉnh sửa CRM còn lại là xem thử trên màn booth.

Khôi phục · Tải lại cùng tab còn sessionStorage để tiếp tục khi máy chủ và phòng còn hoạt động. Thử tải lại sau bước đặt lịch. Khi mạng ngắt, ứng dụng thử kết nối lại và nhận dữ liệu mới nhất. Nếu một thao tác chưa tới máy chủ, thử lại sau khi có mạng. Sau khi End session hoặc khởi động lại máy chủ phải tạo phòng mới.

Kiểm tra · 4 test logic tour và 4 test máy chủ đã đạt. Chạy node --test booth.test.cjs trong frontend để kiểm tra phân quyền, gửi trùng, hết hạn và 20 khách mô phỏng ở cấp API. Chrome chạy 10 lượt qua các mốc thời gian tăng tốc với kết nối ngoài bị chặn. Hai tab khách riêng đã kiểm tra đổi người, tải lại, ngắt mạng tạm thời, chuyển phản hồi, ngắt khách và đóng phòng. Chưa đo tải thực tế hoặc độ trễ tại CES.

Dự phòng · Bản trước đã được lưu riêng ở frontend/.ces-rehearsal/705ffe11, nằm ngoài Git. Khi cần khôi phục để diễn tập, mở PowerShell tại frontend, đặt $env:PORT = '4110' và chạy node .ces-rehearsal/705ffe11/booth.cjs. Bản này dùng node_modules hiện có của frontend. Không ghi đè mã nguồn mới.

Việc tiếp theo · P0.2 và P0.3 cần kiểm tra màn lớn và điện thoại thật trên mạng được phép. Tiếp tục P0.5 bằng kiểm kê quyền xuất bản hình ảnh, nội dung, video. Chưa thu lead, chưa phát hành, không phát sinh phí.

## 01. Tắt máy và mở lại

**Trước khi tắt máy** chọn End session nếu đang mở phòng booth. Lưu PDF nếu muốn giữ kết quả tự đánh giá. Dừng cửa sổ chạy demo bằng Ctrl+C nếu đang mở. Tắt máy bình thường. Phiên ghép nối, mã QR phòng và tiến độ khách không được thiết kế để khôi phục sau khi tắt máy. File trên ổ D vẫn còn.

**Sau khi bật máy** mở PowerShell và chạy hai dòng sau. Giữ cửa sổ đó mở khi trình diễn.

```powershell
Set-Location -LiteralPath 'D:\driver-touchpoints\frontend'
npm.cmd run booth
```

| Mục đích | Mở trong trình duyệt |
| --- | --- |
| Thử nhanh bản 3 phút | [Tự chạy](http://127.0.0.1:4101/ces?play=1) |
| Khách tự thao tác | [Guided Tour](http://127.0.0.1:4101/ces) |
| Màn hình chờ | [Attract Mode](http://127.0.0.1:4101/?attract=1) |
| Chọn người tham gia trên màn hình lớn | [Connected Booth](http://127.0.0.1:4101/booth) |
| Hành trình đầy đủ | [Full Journey](http://127.0.0.1:4101/experience/discovery/1) |
| Có sẵn email để diễn thử phản đối giá | [Handoff](http://127.0.0.1:4101/ces?chapter=Handoff) |
| Tình huống hậu mãi | [Service](http://127.0.0.1:4101/ces?chapter=Service) |

**Bản dự phòng khi mạng yếu:** dùng tour tại cổng 4101 trên laptop, nối trực tiếp màn hình, bật phụ đề, tắt giọng đọc nếu máy thiếu giọng tiếng Anh offline. Nút Play chạy tự động. Bấm vào cảnh để dừng và khám phá. Dùng ← / → để chuyển cảnh. Dùng Reset giữa hai khách. Bấm biểu tượng màn hình thuyết trình để mở ghi chú và chọn cảnh.

**Nếu cần sửa code**, chạy riêng máy chủ phát triển trong cửa sổ PowerShell thứ hai. Cổng 3000 cập nhật khi sửa mã nguồn. Cổng 4101 phục vụ bản build gần nhất và có API ghép nối.

```powershell
Set-Location -LiteralPath 'D:\driver-touchpoints\frontend'
$env:HOST = '127.0.0.1'
$env:BROWSER = 'none'
npm.cmd start
```

Sau khi chỉnh sửa, dừng booth trước khi build. Thực hiện lần lượt, chỉ chuyển bước khi lệnh trước thành công. Tránh build ngay trước buổi demo vì quá trình build ghi lại thư mục đang phục vụ.

```powershell
npm.cmd test -- --watchAll=false --runInBand src/data/ces.test.js
npm.cmd run build
npm.cmd run booth
```

| Hiện tượng | Xử lý |
| --- | --- |
| Không mở được 4101 | Kiểm tra terminal, Node và cổng in ra. Nếu cổng bận, kiểm tra tiến trình trước khi dừng. Có thể đặt $env:PORT = '4111' trong cửa sổ booth rồi dùng cổng tương ứng. |
| Không thấy bản mới | Kiểm tra đang mở 3000 hay 4101. Build lại sau khi sửa và tải lại trang. |
| Không tìm thấy node hoặc express | Kiểm tra đúng ổ D và thư mục frontend. Máy hiện tại đã có Node v24.15.0, npm 11.12.1 và node_modules. Nếu thực sự thiếu thư viện, chuẩn bị Internet và dùng npm.cmd install --legacy-peer-deps trước ngày demo. |
| Trình duyệt chỉ hiện địa chỉ localhost | Đây là chế độ thử trên một máy. Để ghép điện thoại, làm theo mục 05. |
| Khách cũ còn trên màn hình | Reset tour. Với phòng booth, chọn Disconnect hoặc End session rồi tạo phòng mới. Không chia sẻ QR phòng cũ. |

## 02. Điểm lưu công việc

| Thành phần | Trạng thái bàn giao |
| --- | --- |
| Repository | D:\driver-touchpoints · gloriouslee/driver-touchpoints · nhánh main · HEAD 36664ce |
| Git | Các thay đổi và file mới trong working tree chưa commit, chưa push. HEAD là nền cũ. Clone lại từ GitHub sẽ thiếu phần đã làm. |
| Bản chạy | frontend/build đã có bundle main.5c5d2799.js khi bàn giao. Tên bundle đổi sau mỗi lần sửa và build. |
| Bản nguồn | Giữ toàn bộ frontend, kể cả src, public/drive, public/fpt.png, booth.cjs, plugins, package.json và các file cấu hình. Giữ node_modules để chạy offline trên máy này. |
| Hướng dẫn tại booth | frontend/CES-RUNBOOK.md bằng tiếng Anh. Kế hoạch này là tài liệu tiếp nối bằng tiếng Việt. |
| Phạm vi hiện tại | Không deploy, không tạo tài khoản trả phí, không dùng API LLM, không thu lead thật. |

**Bảo toàn bản đang làm:** mở lại đúng D:\driver-touchpoints. Đừng dùng reset, clean, checkout cưỡng bức hoặc thay thư mục bằng bản clone mới. Trước khi chuyển sang máy khác, cần mang theo cả file mới chưa được Git theo dõi. git diff riêng lẻ sẽ bỏ sót chúng. Khi được phép lưu mốc vào Git, rà soát cả asset và tài liệu trước khi commit. Không đưa thông tin khách thật, khóa API hay tài liệu nội bộ chưa duyệt vào public.

```powershell
Set-Location -LiteralPath 'D:\driver-touchpoints'
git status --short --branch
git log -1 --oneline
git diff --stat
git ls-files --others --exclude-standard
```

## 03. Những quyết định đã chốt

**Thông điệp mở đầu:** “Your next customer might be AI.” Dùng AI Visibility làm cửa ngõ. Kể câu chuyện Automotive tương lai → năng lực triển khai DCX từ đầu đến cuối → bằng chứng sản phẩm và nền tảng → bài toán của doanh nghiệp khách tham quan.

- Ưu tiên Marketing/CX Director, CIO/CTO, lãnh đạo kinh doanh, Sales/Service/Operations. Cũng phục vụ chuyên gia kỹ thuật và khách khám phá tự do.
- Cá nhân hóa theo ba chiều gồm nhu cầu người tham quan, persona tài xế và thời gian. Luôn có Start Instantly. Sáu persona dự kiến gồm Family, EV Enthusiast, Premium, Budget-conscious, Existing Owner và Fleet Manager.
- Thời lượng đích gồm 90 giây, 3 phút, toàn hành trình 10–15 phút, khám phá tự do và Auto Play. Tập trung vào lựa chọn làm thay đổi diễn biến. Hiện mới định thời tour 3 phút.
- Thiết bị chưa chốt. Thiết kế ưu tiên màn lớn do Sales điều khiển và điện thoại cá nhân. Hỗ trợ thêm kiosk cảm ứng, tablet, laptop và website chia sẻ sau sự kiện.
- Tiếng Anh Mỹ trước, USD, miles, mph. Chuẩn bị tách chuỗi dịch, đơn vị và giọng đọc theo thiết bị cho giai đoạn sau. Kiểm tra lại các màn hình cũ còn km hoặc giờ 24h.
- Tạo hình kết hợp phim xe cao cấp, đồ họa dữ liệu AI, thành phố tương tác, giới thiệu sản phẩm và thử thách có lựa chọn. Giữ logo FPT, màu cam #F37021, xanh dương #034EA2, xanh lá #50B848, violet #19226D và emerald #33B2C1. Dùng Big Shoulders Display cho tiêu đề sáng tạo đã thống nhất. Kiểm tra quyền dùng BR Omega, dự phòng Segoe UI.
- Toàn bộ AI, CRM, email, giao dịch, dashboard nghiệp vụ là mô phỏng. Chỉ kết nối phiên, analytics triển lãm và đăng ký tư vấn được định hướng dùng dữ liệu thật. Hai phần sau chưa vận hành. Phải trao đổi trước mọi chi phí.
- ChatGPT Apps chỉ xuất hiện ở giai đoạn Service sau sở hữu xe. Tách nội dung quảng cáo có tài trợ khỏi kết quả hữu cơ. Không hứa hẹn vị trí trên AI Search, mức tiết kiệm, ROI hoặc tích hợp thật chưa được xác minh.

## 04. Kịch bản đã chạy và tiêu chí trình diễn

| Thời gian | Cảnh và thao tác chính | Kết quả cần thấy |
| --- | --- | --- |
| 0–20 giây | Search · Chọn ChatGPT, Google hoặc Gemini. Bấm Compare AI results. | Aurora xuất hiện trong câu trả lời minh họa. Business mở bản so sánh nội dung ON.Optima. |
| 20–40 giây | Advisor · Dùng ON.X chọn ngân sách và quãng đường. | E7 phù hợp ngân sách 40.000 USD ở mức quãng đường mặc định. Ngân sách quá thấp kết hợp quãng đường cao phải báo không có kết quả. |
| 40–60 giây | Build · Chọn Pearl white và phụ kiện ON.Match. | Tổng giá và cấu hình thay đổi. Ghi nhận sở thích để theo dõi trong CRM. |
| 60–80 giây | Test drive · Chọn showroom, giờ và xác nhận. | Sales Cloud hiển thị Lead TD-101, mẫu xe, màu, lịch và người phụ trách. |
| 80–105 giây | Email · Bấm Complete test drive. | Marketing Cloud kích hoạt Journey Builder, Gmail có email chứa đúng xe và lịch. Thao tác lặp không gửi trùng. |
| 105–130 giây | Handoff · Reply “Too expensive”, sau đó yêu cầu Sales. | Agentforce Marketing 1:1 gợi ý E5 nếu đã lái E7. Hội thoại chuyển cho Mia cùng lý do. Có thể thử câu trả lời khác trong Gmail mô phỏng. |
| 130–150 giây | Service · Sáu tháng sau, gửi khiếu nại phí dịch vụ trong ChatGPT Apps. | Case CS-2048 xuất hiện ở Service Cloud. Xem chi tiết, gán người xử lý và kiểm tra phản hồi ở góc nhìn khách. |
| 150–180 giây | Impact · Xem kết quả, mở AI readiness check. | Tóm tắt dữ liệu phiên và sáu câu hỏi tự đánh giá. Khách tự trả lời sau phần trình diễn, có thể Print / Save PDF. |

**Cách giải thích:** Human cho xem thao tác trực tiếp. AI Agent dùng gợi ý theo kịch bản và hành động có xác nhận. Customer, Business, Technology và Impact dùng cùng ngữ cảnh. Technology đang là sơ đồ ba nút có thể chọn. Impact đang so sánh trước/sau và KPI nên đo. Cảnh cuối thay Customer bằng Readiness.

**Giới hạn:** Khi nhảy thẳng tới Email hoặc Handoff, ứng dụng có thể tạo lịch và email mẫu để demo tiếp. Sáu tháng sở hữu là bước nhảy thời gian trong tour nhanh. Muốn trình diễn mua xe, nhận xe, tra cứu hoặc đặt lịch dịch vụ, dùng Full Journey. Tour đầy đủ hiện gom 40 điểm chạm gốc thành 20 cảnh thuộc 8 giai đoạn. Hai chế độ có vùng lưu phiên riêng.

## 05. Connected Booth và QR

**Diễn tập trên một máy:** mở /booth → Start booth session → Open visitor view → Join display. Mở thêm một tab khách để kiểm tra chọn Visitor 1 và Visitor 2. Không dùng URL 127.0.0.1 làm QR cho điện thoại khác.

**Thử điện thoại thật:** chỉ dùng LAN riêng tin cậy, có cho phép thiết bị kết nối trực tiếp và phù hợp quy định địa điểm. Dừng server cũ. Dùng ipconfig tìm IPv4 của card mạng đang dùng. Ví dụ dưới đây cần thay IP bằng địa chỉ thực của laptop tại địa điểm mới.

```powershell
Set-Location -LiteralPath 'D:\driver-touchpoints\frontend'
ipconfig
$env:BOOTH_HOST = '192.168.1.20'
npm.cmd run booth
```

1. Mở đúng URL /booth được terminal in ra. Chọn Start booth session. Phải dùng đúng IP được cấu hình, kể cả trên laptop.
2. Điện thoại vào cùng mạng, quét QR, chủ động chọn Join display. Chạy thử đặt lịch, hoàn thành lái thử, phản hồi giá, yêu cầu báo giá và gửi khiếu nại. Đổi người xem trên màn hình lớn.
3. Nếu mạng chặn kết nối ngang, chuyển về tour độc lập trên laptop. Không tắt firewall, không mở cổng Internet công cộng. Thiết bị dùng 4G/5G không truy cập được LAN riêng này.
4. Chọn End session, nhấn Ctrl+C. Mở cửa sổ PowerShell mới để quay về cấu hình mặc định. Sau khi đổi mạng phải kiểm tra lại IP và tạo lại QR.

| Cơ chế | Hiện trạng | Phần cần bổ sung |
| --- | --- | --- |
| Explore | QR độc lập ở màn chờ khi có địa chỉ truy cập được | URL công khai HTTPS sau khi chọn hosting |
| Continue | QR chia sẻ chương với dữ liệu mẫu | Tiếp nối lựa chọn qua token hết hạn, có đồng ý của khách |
| Control | Điện thoại gửi lựa chọn giới hạn theo kịch bản | Điều khiển cảnh, xe và đồng bộ hai chiều |
| Participate | Tám thao tác rút gọn trên điện thoại, booth dựng Business View tương ứng | Kiểm thử reconnect trên mạng thật và bổ sung tình huống nghiệp vụ |
| Collaborate | Nhiều khách tách phiên, chọn và ngắt từng khách | Dashboard tổng hợp ẩn danh, kiểm thử tải, phân quyền presenter |
| Takeaway | Tự đánh giá và lưu PDF cục bộ | QR bộ sưu tập gồm video, giải pháp, kiến trúc và tài liệu đã duyệt |

Máy chủ Express cục bộ chỉ dùng HTTP, lưu phòng trong RAM, truyền mã phiên và chỉ số lựa chọn. Màn hình và điện thoại dùng long polling theo phiên bản. Yêu cầu đang chờ được trả ngay khi có thay đổi hoặc sau khoảng 9 giây khi không có sự kiện. Phòng hết hạn sau 15 phút không được hỏi. Khách hết hạn sau 15 phút không chọn. Giới hạn mã hiện tại là 12 phòng và 30 khách mỗi phòng, **chưa xác nhận khả năng chịu tải thực tế**. Khôi phục cùng tab khi còn phiên. Phản hồi mẫu của Sales và Service được đồng bộ về máy khách. Không nhập dữ liệu cá nhân thật.


## 06. Lộ trình triển khai theo thứ tự ưu tiên

Các mốc dưới đây là kế hoạch đề xuất. T là ngày đầu FPT sử dụng booth, chưa ấn định trong dự án. Ưu tiên một bản trình diễn ổn định trong 1–2 ngày. Giữ một bản tour độc lập có thể quay về ở mọi mốc. Chỉ đưa tính năng đã vượt qua kiểm thử vào luồng demo chính.

### P0 · Chốt bản có thể mang đi trình diễn

| Mã | Việc cần thực hiện | Phụ trách đề xuất | Điều kiện hoàn thành |
| --- | --- | --- | --- |
| P0.1 | Kiểm kê file mới, khóa phiên bản thư viện và lưu mốc mã nguồn sau khi rà soát | Dev | Khôi phục được từ bản lưu riêng, test và build thành công, không lẫn tài liệu nội bộ |
| P0.2 | Thử TV thật, tỉ lệ màn hình, cáp, fullscreen, chuột, cảm ứng và âm thanh | Sales + QA | Chữ đọc được từ vị trí khách, phụ đề không che nút, có chế độ im lặng |
| P0.3 | Chạy một iPhone và một Android với laptop, thử mất mạng và đổi khách | Dev + QA | Không lẫn dữ liệu, QR cũ hết hiệu lực khi đóng phòng, có đường lui khi mất mạng |
| P0.4 | Hoàn thiện tour 180 giây, thêm gợi ý spotlight, chống bấm lặp, chọn cấu hình khả thi | Frontend + UX | Hoàn thành 10 lượt liên tiếp, reset không giữ thông tin người trước, kể cả khi đổi vai và lùi cảnh |
| P0.5 | Kiểm tra nội dung, hình ảnh, logo, nhãn Simulation và quyền công bố | DCX + Marketing | Mỗi claim có nguồn được duyệt. Tắt mục chưa đủ tư liệu. Không hiển thị thông tin riêng của Sales cho khách |
| P0.6 | Chốt cách nhận yêu cầu tư vấn, người tiếp nhận và quyền quản trị | Business owner + IT | Chỉ mở thu lead sau khi duyệt nơi nhận, biểu mẫu đồng ý, phân quyền, thời hạn lưu, xuất và xóa dữ liệu |
| P0.7 | Kiểm tra tải, lưu bản ổn định, chuyển giao hướng dẫn và diễn tập sự cố | Dev + Sales | Có biên bản thiết bị, số phiên tối đa đã đo, lỗi còn lại và cách khôi phục trước khi mở booth |

**Bản tối thiểu nếu thời gian gấp:** tour độc lập 3 phút, X-Ray, phụ đề, fullscreen, tự đánh giá, Reset và Presenter Notes. Bật Connected Mode khi đã thử mạng thật. Nếu luồng nhận lead chưa duyệt, chỉ trình diễn dữ liệu mẫu và giới thiệu khách gặp Sales trực tiếp. Không hứa hẹn đã có CRM thật.

### P1 · Hoàn thiện trải nghiệm và nội dung

1. **Journey Engine.** Tách dữ liệu cảnh khỏi UI, gắn mỗi cảnh với sản phẩm, offering, sự kiện đầu vào, hành động, dữ liệu đầu ra, điều kiện đi tiếp, phương án quay lại và reset. Tạo preset 90 giây, 3 phút, Full, Deep Dive, Auto. Thử các nhánh sẵn sàng mua, giá cao, cần thời gian, so sánh hãng khác và yêu cầu Sales.
2. **Cá nhân hóa.** Chọn mục tiêu khách trước, đề xuất lộ trình theo persona và thời lượng. Cho phép bỏ qua. Ví dụ CMO + Family + 3 phút tập trung AI Visibility → ON.X → Lead → Journey Builder → Agentforce → Impact. CTO ưu tiên luồng dữ liệu, tích hợp và quyền truy cập. Không đánh đồng hồ sơ người tham quan với Oliver.
3. **Guide.** Đã có spotlight theo nút thật trên tour CES. Mở rộng sang Full Journey, nhắc sau thời gian chờ, Skip, Back, Replay, tắt chuyển động, subtitle, voice-over cục bộ và ghi chú riêng cho Sales. Mỗi chỉ dẫn nói rõ hành động, lý do và kết quả. Đồng bộ chương với audio trên điện thoại khi có phiên.
4. **Solution Explorer.** Hoàn thiện từng trang theo bảy lớp ở mục 07. X-Ray trên thành phần cụ thể mở đúng sản phẩm, cho xem video và trở về đúng trạng thái. Đưa nội dung lên thiết bị theo nhu cầu, ảnh nhẹ thay cho video khi đường truyền kém.
5. **Connected Experience.** Bổ sung luồng hai chiều có xác nhận, resume sau mất kết nối, quyền điều khiển dành cho Sales, QR dùng một lần cho chuyển phiên, tách QR công khai và QR điều khiển. Đóng phiên phải thu hồi quyền. Kiểm thử nhiều máy và tình huống cùng chọn một lúc.
6. **Chuyển đổi.** Hoàn thiện bộ đánh giá 12–18 câu, gợi ý giải pháp từ quy tắc minh bạch, roadmap Assess → Foundation → Activate → Scale → Optimize và báo cáo sáu trang. Bản hiện tại chỉ có sáu câu và bản in nhanh. Không yêu cầu để lại email để xem kết quả.
7. **Vận hành thật.** Triển khai các module P0/P1 của Studio ngay khi hạ tầng và quy trình dữ liệu được duyệt. Đưa vào chạy thử bằng dữ liệu giả trước. Đo tổng hợp trước khi cân nhắc gắn phiên với một lead có đồng ý.

### P2 · Mở rộng thành nền tảng dùng lại sau CES

- **Aurora Automotive Universe.** Mở rộng E5, E7, E9 với E3, GT, Van. Xây dựng Aurora Motors, ID, Drive, Connect, Charge, Care, Finance, Rewards như các bề mặt mô phỏng dùng chung hồ sơ và cấu hình. Giá, range, tên xe là dữ liệu hư cấu.
- **3D.** Thử một GLB xe có quyền sử dụng, góc quay 360°, vật liệu đổi màu, hotspot và ảnh dự phòng trước khi làm thành phố 3D. Giữ lựa chọn màu, phiên bản và phụ kiện nhất quán trong báo giá, email, CRM, giao xe. Sau đó thêm showroom, trạm sạc, workshop, thời gian trong ngày và camera theo tuyến.
- **Watch → Try → Build.** Mở rộng từ xem sự kiện và thao tác CRM sang workflow có thể chỉnh sửa. Cho đổi thời gian chờ, điều kiện, nhánh email, bật/tắt mô phỏng AI, chạy lại và so sánh. Lưu nguồn gốc dữ liệu trong Customer 360. Thêm Integration Control Room với event, payload minh họa, mapping, retry và audit.
- **What If.** Thử email không mở, phản đối giá, từ chối marketing, CRM gián đoạn, AI không đủ dữ liệu, yêu cầu người thật và hết hàng. Mỗi nhánh có kết quả mong đợi, khôi phục trạng thái gốc và hiển thị khác biệt trên Customer, Business, Technology, Impact.
- **Architecture Sandbox.** Dựng preset Salesforce, Adobe, Composable, Hybrid và AI-first. Chỉ bật những sơ đồ đã được thẩm định, gắn nhãn Reference architecture. Không coi các liên kết minh họa là sản phẩm đã tích hợp sẵn.
- **Pitch in 60 Seconds.** Chọn ngành, vai trò, nền tảng đang có, thách thức và thời lượng. Xếp hạng các cảnh theo luật, kiểm tra điều kiện tiên quyết, cho Sales preview rồi tạo đường dẫn và QR riêng. Không cần LLM.

## 07. Ma trận nội dung và tài nguyên

| AI Offering | Demo chủ lực | Bằng chứng và dịch vụ DCX |
| --- | --- | --- |
| Visibility | ON.Optima · AEO/GEO · so sánh nguồn trả lời | Audit câu hỏi, độ phủ nội dung, tái tạo nội dung, FAQ, CMS, theo dõi tỷ lệ được trích dẫn |
| Accessibility | Catalog, CMS, ON.Browser ở mức ý tưởng | Quyền truy cập, dữ liệu được phép công bố, feed và tích hợp DXP |
| Understandability | ON.X · so sánh EV | Chuẩn hóa thuộc tính, đơn vị, giá và ngữ cảnh trong catalog |
| Interactivity | Marketing Cloud · Agentforce Marketing 1:1 | Dữ liệu khách hàng, điều phối email, lịch sử hội thoại và consent |
| Actionability | ON.E · đặt lịch lái thử · ChatGPT Apps khi hậu mãi | Commerce, kiểm tra khả dụng, xác nhận hành động, chống giao dịch trùng |
| Trustworthiness | Bàn giao cho người thật, xử lý ngoại lệ | Phân quyền, lưu vết, phê duyệt, giám sát và vận hành |

**Sáu core services** giữ nguyên nội dung cốt lõi của offering cũ gồm Experience Strategy, Experience Design, Experience Platform Development, Commerce Platform Development, Experience Insights, Maintenance & Operation Support. Mỗi sản phẩm cần chỉ ra FPT có thể tư vấn, thiết kế, triển khai, tích hợp, chuyển đổi, vận hành và tối ưu phần nào.

**Bảy lớp Solution Explorer:** Overview → Interactive Demo → How it works → Solution Architecture → Product Media → Business Value → Delivery Capabilities. Mỗi trang có đường dẫn riêng, giải pháp liên quan, Save, Share via QR và Talk to FPT khi có đầu mối được duyệt.

**Danh mục tiếp theo:** mở rộng ON.Optima, ON.X, ON.Match, ON.E, ON.Browser, Salesforce Sales/Service Cloud, Marketing Cloud, Agentforce, Data 360, Commerce, Adobe AEM/AEP/AJO/Analytics/Target, ChatGPT Apps, ChatGPT Ads, Sitecore, Liferay và Shopify. Ưu tiên tính đúng đắn của mockup, ghi nguồn, ngày xác minh và quyền sử dụng. Không công bố số liệu nhân sự, chứng chỉ, giá trị tiết kiệm hoặc case study từ deck cũ nếu chưa xác nhận lại.

| Nguồn đầu vào | Vị trí hoặc tình trạng | Công việc tiếp theo |
| --- | --- | --- |
| Brand Guidelines | C:\Users\HoangLH35\Downloads\Documents\Brand-Guidelines_Sept2026_compressed.pdf | Kiểm tra logo, font, màu và ảnh Automotive trước khi phát hành |
| Offering tổng quan | C:\Users\HoangLH35\Downloads\FPT_DCX_Service_Offerings_Overview.pdf | Đối chiếu sáu AI Offerings và nhóm dịch vụ |
| Offering cũ | C:\Users\HoangLH35\Downloads\FSOFT CX Offering_Full_Dec2026.pdf | Tham khảo dịch vụ, DXMA, delivery, đối tác và portfolio. Không đưa nguyên bản lên website công khai |
| Video ON.Ecosystem | Chủ dự án sẽ gửi sau | Kiểm tra quyền, tạo poster, teaser 5–10 giây, highlight 20–45 giây và bản đầy đủ có chapter, phụ đề, transcript |
| Tư liệu khác | Dev và content chủ động tìm từ nguồn chính thức | Ghi nguồn, quyền, phạm vi public/internal/draft, phương án thay thế và thời điểm duyệt |

**Quy trình video:** lưu bản gốc ngoài thư mục public. Chọn clip theo cảnh, tối ưu bản booth và mobile, gắn nhãn Real Product Footage. Tích hợp preview, video theo ngữ cảnh, chapter, thư viện, case study, bộ sưu tập mang về. Đóng video phải trả lại đúng vị trí và dữ liệu. Nếu thiếu clip, chạy mô phỏng trọn vẹn, không để nút rỗng.

## 08. Experience Studio và ranh giới dữ liệu

Studio là phạm vi đã thống nhất, chưa có portal quản trị hoàn chỉnh. Phân kỳ dưới đây là thứ tự ưu tiên trong nhánh quản trị. Booth hiện chỉ có bộ điều khiển đơn giản.

| Module | Đợt | Phạm vi và tiêu chí |
| --- | --- | --- |
| A · Event Management | P1 | Nhiều sự kiện có nội dung, thiết bị, QR và số liệu độc lập |
| B · Content Management | P1 | Biên tập landing, giải pháp, case study, subtitle và notes, có preview và lịch sử phiên bản |
| C · Media Library | P0 | Upload hoặc gắn URL, thumbnail, phân loại quyền, chapter, phụ đề và kiểm tra link |
| D · Journey Studio | P2 | Kéo thả cảnh, điều kiện nhánh, thời lượng, preset và Pitch Builder |
| E · Lead Management | P0 | New → Reviewed → Qualified → Contacted → Meeting → Closed. Có owner, follow-up, consent và xuất dữ liệu theo quyền |
| F · Analytics | P0–P1 | Đếm phiên, QR, completion, drop-off, nội dung quan tâm, assessment, chuyển đổi và báo cáo sự kiện |
| G · Booth Control | P0 | Theo dõi kết nối, chọn phiên, reset, màn chờ, tạm dừng ghép nối và phát hiện lỗi |
| H · Users & Security | P0–P2 | Đăng nhập và quyền tối thiểu trước khi nhận dữ liệu. Mở rộng Super Admin, Event Manager, Editor, Sales, Presenter, Analyst và audit |

**Hai vùng dữ liệu tách biệt.** Simulation chỉ dùng bản ghi giả và lựa chọn của phiên. Exhibition dùng định danh sự kiện, thống kê tổng hợp và lead có đồng ý. Không đưa nội dung chat, ghi chú CRM, tên, email, kết quả assessment hoặc token điều khiển vào analytics hay URL chia sẻ. Không tự động gắn phiên demo với cá nhân.

- Thiết kế dữ liệu đề xuất gồm events, content_versions, media, journeys, booth_sessions, anonymous_events, leads, consents, assignments và audit_logs. Đây chưa phải schema đã triển khai.
- Chỉ nhận lead thật sau khi xác định người quản trị, nơi lưu, nội dung đồng ý, thời hạn lưu, quyền truy cập, cách xuất/xóa và đường truyền an toàn. Dùng dữ liệu giả để kiểm tra trước.
- Trước khi bật thu thập, thử tài khoản sai vai trò, hai sự kiện khác nhau, đăng ký lặp, rút đồng ý, lọc dữ liệu xuất và thu hồi quyền sau triển lãm. Không đưa dữ liệu thật vào máy chủ booth HTTP.

## 09. Bản đồ mã nguồn và triển khai

Đường dẫn tương đối từ D:\driver-touchpoints\frontend. Tiếp tục nền React 19, CRA/CRACO và Tailwind hiện có. Chưa chuyển Next.js hoặc TypeScript. Không cần viết lại để tiếp tục các việc P0.

| Đường dẫn | Vai trò |
| --- | --- |
| src/App.js · src/pages/Home.jsx · src/components/home/Hero.jsx | Route, màn chờ, landing và lối vào tour |
| src/pages/Ces.jsx · src/pages/ces.css | Bộ điều khiển 180 giây, subtitle, giọng trình duyệt, điều hướng, chia sẻ chương, presenter |
| src/data/ces.js · src/data/ces.test.js | Kịch bản, dữ liệu mẫu, điều kiện, hành động, sáu câu hỏi và kiểm thử |
| src/pages/Booth.jsx · src/pages/booth.css · booth.cjs | Màn booth, khách tham gia, ghép phòng, phát lại lựa chọn, giới hạn phiên |
| src/pages/Experience.jsx · src/pages/Showcase.jsx · src/data/showcase.js · src/data/journey.js | Hành trình cũ, nhóm cảnh, deep link, dữ liệu xe và persona |
| src/components/showcase/AgentJourney.jsx · Xray.jsx | Chế độ agent, kiến trúc, impact, ON.Optima và bản in |
| src/components/showcase/Devices.jsx · SearchDemo.jsx · Simulator.jsx · Mail.jsx · Service.jsx | Mockup thiết bị, tìm kiếm, cấu hình, email và dịch vụ |
| src/components/showcase/Business.jsx · JourneyBuilder.jsx · Conversation.jsx | CRM, journey và hội thoại hai phía |
| src/data/crm.js · marketing.js · conversation.js | Quy tắc tạo bản ghi, kích hoạt email, phản hồi và bàn giao |
| public/drive · public/fpt.png · src/data/images.js | Asset booth cục bộ và ánh xạ ảnh |

**Triển khai online dự kiến:** người dùng tự deploy. Chọn frontend làm thư mục app, chạy npm.cmd run build trên Windows hoặc npm run build trên môi trường build, đầu ra build. Cấu hình fallback SPA cho route giao diện và kiểm tra tải lại deep link. Không rewrite API /room thành HTML. Build tĩnh chỉ đủ cho hành trình độc lập. Cần host riêng hoặc thay API phiên bằng dịch vụ trạng thái dùng chung trước khi đưa Connected Booth lên Internet. Ẩn lối vào booth nếu host chỉ chạy bản tĩnh.

**Quyết định chi phí:** ưu tiên máy đang có, hosting doanh nghiệp đã được phép dùng hoặc dịch vụ đáp ứng điều kiện thương mại với chi phí bằng 0. Vercel là đích mong muốn, cần xác minh điều khoản trước phát hành. Supabase, CDN, hosting trả phí và các công cụ khác là ứng viên, chưa được chọn hoặc mua. Nếu có phí phải báo mức phí, thời hạn, chi phí vượt hạn mức và phương án không trả phí trước khi xin quyết định.

## 10. Kiểm thử, ngày sự kiện và bàn giao tiếp

**Đã kiểm tra ở vòng triển khai gần nhất:** build production thành công, 4/4 test logic đạt. Chrome chạy qua tám cảnh, các tab, bản in và hai phiên khách tách biệt trên cùng máy. Đã kiểm tra tour bằng đồng hồ tăng tốc đủ 180 nhịp khi chặn request ra ngoài. Đã xem màn desktop, mobile và kiểm tra chiều rộng 320–1366 px ở một số luồng. Đây là kiểm tra cục bộ, chưa phải chứng nhận triển lãm hoặc đo tải.

| Mốc đề xuất | Checklist | Điều kiện chuyển bước |
| --- | --- | --- |
| T−7 hoặc sớm nhất có thể | Chốt thiết bị, mạng, vật liệu, người duyệt và địa chỉ public nếu có. Duyệt nội dung Sales. | Có phương án độc lập khi Internet mất |
| T−3 | Thử 2 điện thoại thật rồi tăng dần 5, 10, 20 phiên. Đo độ trễ, lỗi, bộ nhớ, nhiệt máy, chất lượng video. | Chỉ sử dụng mức tải đã đo. Nếu cần vượt 30 khách/phòng, phải đổi thiết kế và thử lại |
| T−1 | Đóng băng bản đã test, giữ bản dự phòng, kiểm thử không Internet, kiểm tra nguồn điện, adapter, fullscreen và âm thanh | Sales tự chạy được toàn bộ kịch bản và xử lý sự cố |
| Mỗi sáng | Mở máy, chạy server, xác nhận IP/QR, thử một lượt từ điện thoại đến CRM và reset | Không có dữ liệu khách trước, không có thông báo cá nhân trên màn hình |
| Giữa các lượt | Chọn đúng khách, xác nhận họ đồng ý chiếu lựa chọn, ngắt phiên và quay lại Attract | Không lộ dữ liệu hoặc quyền điều khiển phiên trước |
| Kết thúc | Đóng phòng, dừng server, thu hồi mã, nếu có hệ quản trị thật thì xuất báo cáo theo quyền và xử lý dữ liệu theo thời hạn | Không giữ phòng mở hoặc công khai tài liệu nội bộ |

**Mục tiêu cần đo:** reset dưới 3 giây, chuyển động 60 FPS desktop và 30–60 FPS mobile, khả năng phục vụ 20 phiên realtime và 50 phiên độc lập. Mục tiêu đồng bộ dưới 500 ms cần kiểm chứng trên mạng sự kiện. Đo độ trễ p95 rồi quyết định điều chỉnh hoặc chuyển sang cơ chế đẩy sự kiện. Không công bố các mục tiêu như kết quả đã đạt.

**Điểm còn chờ:** ngày sử dụng booth thực tế, loại TV/kiosk, kết nối mạng được địa điểm cho phép, video ON.Ecosystem, các claim và case study được duyệt, nơi nhận lead thật, quyền hosting. Có thể tiếp tục kiểm thử và phát triển offline trong khi chờ.

### Lời nhắc để tiếp tục ở phiên làm việc sau

> Mở D:\driver-touchpoints, đọc CES-IMPLEMENTATION-PLAN.md và frontend/CES-RUNBOOK.md. Kiểm tra git status, giữ nguyên thay đổi local và file untracked. Chạy bản build hiện có trên cổng 4101 trước. Tiếp tục P0 từ mục chưa nghiệm thu, ưu tiên ổn định tour, ghép điện thoại thật, nhánh demo và hướng dẫn. Mọi AI, CRM và nghiệp vụ đều là mockup. Không phát sinh phí, không deploy, không thu thông tin thật khi chưa được duyệt. Cập nhật kết quả kiểm thử và việc còn lại trong tài liệu này.
