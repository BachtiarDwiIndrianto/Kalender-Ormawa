import argon2 from 'argon2';

const password = process.argv[2];

if (!password || password.length < 8) {
  console.error(
    'Pemakaian: npm run hash-password -- "<kata-sandi-minimal-8-karakter>"',
  );
  process.exit(1);
}

const hash = await argon2.hash(password, {
  type: argon2.argon2id,
});

console.log('\nTambahkan baris ini ke BackEnd/.env:\n');
console.log(`ADMIN_PASSWORD_HASH="${hash}"`);
console.log('');
