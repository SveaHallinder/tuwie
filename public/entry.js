if(/^#(invite|recovery|email_change)_token=/.test(location.hash))location.replace('/admin'+location.hash)
