package org.kakehashi.android.data

/**
 * Copies the lists kept on the phone into the reader's account, as the web app merges what was saved
 * before sign-in. The copy is additive: lists with the same name are reused and words already there
 * are kept. Changes made afterwards stay on each side.
 */
suspend fun KakehashiApi.mergeLocalLists(store: LocalStore) {
    val remote = myLists()
    for (local in store.lists()) {
        val target = remote.firstOrNull { it.name == local.name }?.id ?: createList(local.name).id
        val already = listEntries(target).map { it.entryId }.toSet()
        for (entryId in store.entryIds(local.id)) {
            if (entryId !in already) addToList(target, entryId)
        }
    }
}

/**
 * Brings the account's lists onto the phone, when signed in: a list missing here is created with its
 * words. Additive, like the copy at sign-in; nothing is removed on either side.
 */
suspend fun KakehashiApi.pullLists(store: LocalStore) {
    val local = store.lists().associateBy { it.name }
    for (remote in myLists()) {
        val localId = local[remote.name]?.id ?: store.createList(remote.name)
        val known = store.entryIds(localId).toSet()
        for (word in listEntries(remote.id)) {
            if (word.entryId !in known) store.add(localId, word.entryId)
        }
    }
}

/**
 * Mirrors a change to one list into the account, when signed in: the remote list of the same name is
 * used, and created when missing (unless `create` is false). Best effort: the local change stands even if this fails.
 */
suspend fun KakehashiApi.mirrorChange(
    settings: ServerSettings,
    listName: String,
    create: Boolean = true,
    change: suspend KakehashiApi.(Int) -> Unit,
) {
    if (settings.sessionCookie == null) return
    runCatching {
        val remoteId = myLists().firstOrNull { it.name == listName }?.id ?: if (create) createList(listName).id else return
        this.change(remoteId)
    }
}

/** Deletes a list in the account too, when signed in, so the next sign-in does not bring it back. */
suspend fun KakehashiApi.mirrorDelete(settings: ServerSettings, listName: String) {
    if (settings.sessionCookie == null) return
    runCatching { myLists().firstOrNull { it.name == listName }?.let { deleteList(it.id) } }
}
