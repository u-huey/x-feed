#!/usr/bin/env bash
set -euo pipefail

key=${1:?cách dùng: install.sh "<public key của GitHub Actions>"}
src=$(cd "$(dirname "$0")" && pwd)
dir=/opt/x-feed
user=xfeed-deploy
home=/home/$user

id "$user" >/dev/null 2>&1 || useradd --create-home --shell /bin/sh "$user"

docker network inspect xfeed >/dev/null 2>&1 || docker network create xfeed >/dev/null

install -d -m 755 "$dir"
install -d -m 700 "$dir/backups"
install -d -m 700 -o 10001 -g 10001 "$dir/data"
install -m 644 "$src/compose.yml" "$dir/compose.yml"
install -m 755 "$src/deploy.sh" "$dir/deploy.sh"
[[ -f $dir/secret.env ]] || (umask 077 && echo "XFEED_TOKEN=$(openssl rand -hex 32)" >"$dir/secret.env")

echo "$user ALL=(root) NOPASSWD: $dir/deploy.sh" >/etc/sudoers.d/$user
chmod 440 /etc/sudoers.d/$user
visudo -cqf /etc/sudoers.d/$user

install -d -m 700 -o "$user" -g "$user" "$home/.ssh"
printf 'restrict,command="sudo %s \\"$SSH_ORIGINAL_COMMAND\\"" %s\n' "$dir/deploy.sh" "$key" >"$home/.ssh/authorized_keys"
chown "$user:$user" "$home/.ssh/authorized_keys"
chmod 600 "$home/.ssh/authorized_keys"
echo "đã cài vào $dir"
