C:\Users\navee\Desktop\Freelancing\Mobifix\android\app>keytool -list -v -keystore "C:\Users\navee\Desktop\Freelancing\Mobifix\android\app\my-upload-key.keystore" -alias my-key-alias
Enter keystore password:

Alias name: my-key-alias
Creation date: 20-Apr-2025
Entry type: PrivateKeyEntry
Certificate chain length: 1
Certificate[1]:
Owner: CN=Gowtham, OU=Unknown, O=Unknown, L=Unknown, ST=Unknown, C=Unknown
Issuer: CN=Gowtham, OU=Unknown, O=Unknown, L=Unknown, ST=Unknown, C=Unknown
Serial number: ed3f4480e84cfc68
Valid from: Sun Apr 20 18:51:31 IST 2025 until: Thu Sep 05 18:51:31 IST 2052
Certificate fingerprints:
         SHA1: 96:CD:63:1F:B2:EB:AB:FC:5C:FF:01:AA:BE:D5:BE:5D:7D:20:B2:35
         SHA256: 24:18:E1:DF:E6:1E:8E:CF:4A:77:ED:B3:29:D7:F0:65:7F:80:01:E8:19:8B:AE:A6:72:BE:B1:C2:FB:D1:4D:36
Signature algorithm name: SHA384withRSA
Subject Public Key Algorithm: 2048-bit RSA key
Version: 3

Extensions:

#1: ObjectId: 2.5.29.14 Criticality=false
SubjectKeyIdentifier [
KeyIdentifier [
0000: A1 2D 9A 9F B5 DE 36 A6   88 00 C2 FB 1A 14 A7 95  .-....6.........
0010: D5 82 31 7B                                        ..1.
]
]


> Task :app:signingReport
Variant: debug
Config: debug
Store: C:\Users\navee\Desktop\Freelancing\Mobifix\android\app\my-upload-key.keystore
Alias: my-key-alias
MD5: D6:9D:84:15:FC:8A:56:FA:75:C4:83:B7:0E:96:3A:C8
SHA1: 96:CD:63:1F:B2:EB:AB:FC:5C:FF:01:AA:BE:D5:BE:5D:7D:20:B2:35
SHA-256: 24:18:E1:DF:E6:1E:8E:CF:4A:77:ED:B3:29:D7:F0:65:7F:80:01:E8:19:8B:AE:A6:72:BE:B1:C2:FB:D1:4D:36
Valid until: Thursday, 5 September, 2052
----------
Variant: release
Config: release
Store: C:\Users\navee\Desktop\Freelancing\Mobifix\android\app\my-upload-key.keystore
Alias: my-key-alias
MD5: D6:9D:84:15:FC:8A:56:FA:75:C4:83:B7:0E:96:3A:C8
SHA1: 96:CD:63:1F:B2:EB:AB:FC:5C:FF:01:AA:BE:D5:BE:5D:7D:20:B2:35
SHA-256: 24:18:E1:DF:E6:1E:8E:CF:4A:77:ED:B3:29:D7:F0:65:7F:80:01:E8:19:8B:AE:A6:72:BE:B1:C2:FB:D1:4D:36
Valid until: Thursday, 5 September, 2052
----------
Variant: debugAndroidTest
Config: debug
Store: C:\Users\navee\Desktop\Freelancing\Mobifix\android\app\my-upload-key.keystore
Alias: my-key-alias
MD5: D6:9D:84:15:FC:8A:56:FA:75:C4:83:B7:0E:96:3A:C8
SHA1: 96:CD:63:1F:B2:EB:AB:FC:5C:FF:01:AA:BE:D5:BE:5D:7D:20:B2:35
SHA-256: 24:18:E1:DF:E6:1E:8E:CF:4A:77:ED:B3:29:D7:F0:65:7F:80:01:E8:19:8B:AE:A6:72:BE:B1:C2:FB:D1:4D:36
Valid until: Thursday, 5 September, 2052
----------